// These read-only queries are also used by the main site's guest UI.
async function query(name, input) {
  const url = new URL("/api/trpc/"+name, location.origin);
  if (input) url.searchParams.set("input", JSON.stringify(input));
  const controller = typeof AbortController === "function" ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), 5000) : null;
  const response = await fetch(url, {credentials:"omit", ...(controller ? {signal: controller.signal} : {})}).finally(() => { if (timer) clearTimeout(timer); });
  if (!response.ok) throw new Error("Public catalog unavailable");
  const result = (await response.json()).result?.data;
  if (result?.status !== "success") throw new Error("Public catalog unavailable");
  return result.data;
}
const firstSkillsCacheKey = "topview:public-skills:first-page:v1";
const skillPageSize = 20;
let firstPageRequest;
let libraryRequest;

async function fetchSkillPage(pageNum) {
  const page = await query("canvasSkill.listLibrary", {
    sort: "featured", pageNum, pageSize: skillPageSize
  });
  if (!Array.isArray(page?.items) || page.pageNo !== pageNum || !Number.isFinite(page.total))
    throw new Error("Invalid skill page");
  return page;
}

const animeStyleLists = new Map();
/** The Anime Studio styles of the operations console, named in this language. */
export function animeStyles(language) {
  if (!animeStyleLists.has(language)) {
    const list = query("animeStudio.styles", { language });
    animeStyleLists.set(language, list);
    list.catch(() => animeStyleLists.delete(language));
  }
  return animeStyleLists.get(language);
}

export function cachedPublicSkills() {
  try {
    const items = JSON.parse(localStorage.getItem(firstSkillsCacheKey));
    return Array.isArray(items) ? items.slice(0, skillPageSize) : [];
  } catch {
    return [];
  }
}

export function preloadPublicSkills() {
  firstPageRequest ??= fetchSkillPage(1).then(page => {
    try {
      const cards = page.items.slice(0, skillPageSize).map(item => ({
        id: item.id, name: item.name, skillName: item.skillName,
        description: item.description, tags: item.tags,
        coverImageUrl: reusableCover(item.coverImageUrl),
        compressedCoverUrl: reusableCover(item.compressedCoverUrl)
      }));
      localStorage.setItem(firstSkillsCacheKey, JSON.stringify(cards));
    } catch {
      // The current page still works when browser storage is unavailable.
    }
    return page;
  }).catch(error => {
    firstPageRequest = undefined;
    throw error;
  });
  return firstPageRequest;
}

function reusableCover(source) {
  try {
    const url = new URL(source);
    if (url.protocol === "https:" && !url.search && !url.username && !url.password)
      return url.href;
  } catch {
    return undefined;
  }
}

export function publicSkills() {
  libraryRequest ??= (async () => {
    const first = await preloadPublicSkills();
    const items = [...first.items];
    for (let pageNum = 2; items.length < first.total; pageNum++) {
      const page = await fetchSkillPage(pageNum);
      if (!page.items.length) break;
      items.push(...page.items);
    }
    return items;
  })().catch(error => {
    libraryRequest = undefined;
    throw error;
  });
  return libraryRequest;
}
function group(providers, { kind, sourceBucket } = {}) {
  const models = (providers || []).filter(p => Number(p.status) !== 0).flatMap(p =>
    (p.models || []).map(m => ({ ...m, _provider: p }))
  )
    .filter(m => (m.id || m.submitModel) && !m.disabled && Number(m.status) !== 0)
    .sort((a,b) => Number(b.placement?.section === "featured") - Number(a.placement?.section === "featured") || (a.placement?.order ?? 9999) - (b.placement?.order ?? 9999));
  return {models: models.map(m => {
    const p = m.parameters && typeof m.parameters === "object" ? m.parameters : {};
    const provider = m._provider || {};
    const resolutions = Array.isArray(p.resolutions)
      ? p.resolutions.map(r => {
          const value = String(r);
          return kind === "video" && value && !/[pk]$/i.test(value) ? `${value}p` : value;
        })
      : m.submitParameterOptions?.resolution;
    const durations = Array.isArray(p.durations) ? p.durations : m.submitParameterOptions?.duration;
    return {
      submitModel: m.id || m.submitModel,
      displayName: m.name || m.displayName || m.id || m.submitModel,
      defaultSubmitParameters: m.defaultOptions || m.defaultSubmitParameters,
      inputImageMode: p.inputImageMode ?? m.inputImageMode,
      maxInputImageCount: p.maxInputImageCount ?? m.maxInputImageCount,
      enableAutoDuration: p.enableAutoDuration === true,
      parameters: p,
      pricing: m.pricing && typeof m.pricing === "object" ? m.pricing : undefined,
      originPricing: m.originPricing && typeof m.originPricing === "object" ? m.originPricing : undefined,
      badges: Array.isArray(m.badges) ? m.badges : [],
      tags: Array.isArray(m.tags) ? m.tags : [],
      status: m.status,
      preferred: m.placement?.section === "featured" || Boolean(m.preferred),
      providerId: provider.providerId || m.providerId || "",
      providerName: provider.providerName || m.providerName || "",
      logoS3Path: m.logoS3Path || provider.logoS3Path || "",
      providerLogoS3Path: provider.logoS3Path || m.providerLogoS3Path || "",
      sourceBuckets: sourceBucket ? [sourceBucket] : (Array.isArray(m.sourceBuckets) ? m.sourceBuckets : []),
      submitParameterOptions: {
        aspectRatio: p.ratios ?? m.submitParameterOptions?.aspectRatio,
        resolution: resolutions,
        duration: durations,
        quality: p.quality ?? m.submitParameterOptions?.quality,
        background: p.background ?? m.submitParameterOptions?.background
      }
    };
  })};
}
export async function publicModels() {
  const [image,video] = await Promise.all([query("aiImage.getAiImageConfig"),query("aiVideo.getAiVideoConfig")]);
  return {
    image_edit: group(image.imageEdit || image.image_edit, { kind: "image", sourceBucket: "imageEdit" }),
    text_to_image: group(image.textToImage || image.text_to_image, { kind: "image", sourceBucket: "textToImage" }),
    text_to_video: group(video.textToVideo || video.text_to_video, { kind: "video", sourceBucket: "textToVideo" }),
    image_to_video: group(video.imageToVideo || video.image_to_video, { kind: "video", sourceBucket: "imageToVideo" }),
    video_edit: group(video.videoEdit || video.video_edit || video.omniReference || video.omni_reference, { kind: "video", sourceBucket: "videoEdit" })
  };
}
