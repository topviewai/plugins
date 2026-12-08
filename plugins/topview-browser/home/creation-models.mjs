/**
 * Creation model lists — same source family as Canvas TextToImage / AIVideo.
 *
 * Live catalog only: the homepage installs the main-site Canvas dialog
 * config from guest tRPC publicModels() (getAiImageConfig / getAiVideoConfig).
 * Video membership follows the Canvas AIVideo dock: imageToVideo + videoEdit,
 * deduped by exact model.id. Board catalog is not mixed in. Static JSON is
 * never used as a successful fallback.
 */

const cache = { image: null, video: null, catalog: null };
let catalogGeneration = 0;
let catalogStatus = "idle";


const VIDEO_DOCK_BUCKETS = ["imageToVideo", "videoEdit"];
const KLING_GROUP_LEADING_MODEL_IDS = ["kling-v4-omni", "kling-v4"];


function prioritizeKlingGroupModels(models) {
  const leading = KLING_GROUP_LEADING_MODEL_IDS.flatMap((id) => {
    const model = models.find((item) => item.id === id);
    return model ? [model] : [];
  });
  if (leading.length === 0) return [...models];
  const leadingIds = new Set(leading.map((model) => model.id));
  return [...leading, ...models.filter((model) => !leadingIds.has(model.id))];
}

function parseHybridUploadsRef(value) {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return undefined;
  return value;
}

function numericLimit(value) {
  return typeof value === "number" && Number.isFinite(value) ? value : undefined;
}

function unionExtensionList(left, right) {
  const out = [];
  const seen = new Set();
  for (const item of [...(Array.isArray(left) ? left : []), ...(Array.isArray(right) ? right : [])]) {
    const ext = String(item || "").trim();
    if (!ext) continue;
    const key = ext.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(ext);
  }
  return out.length ? out : undefined;
}

/**
 * Union supportHybridUploadsRef from the same model.id across Canvas dock
 * buckets. A first-seen object with maxVideos: 0 must not hide a later
 * bucket that actually allows video references.
 */
function mergeHybridUploadsRef(left, right) {
  const a = parseHybridUploadsRef(left);
  const b = parseHybridUploadsRef(right);
  if (!a) return b;
  if (!b) return a;
  const merged = { ...a, ...b };
  const takeMax = (key) => {
    const av = numericLimit(a[key]);
    const bv = numericLimit(b[key]);
    if (av == null) return bv;
    if (bv == null) return av;
    return Math.max(av, bv);
  };
  const takeMin = (key) => {
    const av = numericLimit(a[key]);
    const bv = numericLimit(b[key]);
    if (av == null) return bv;
    if (bv == null) return av;
    return Math.min(av, bv);
  };
  for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) {
    if (key.startsWith("max") || key.startsWith("Max")) {
      const value = takeMax(key);
      if (value != null) merged[key] = value;
    } else if (key.startsWith("min") || key.startsWith("Min")) {
      const value = takeMin(key);
      if (value != null) merged[key] = value;
    } else if (key.startsWith("allowed") && key.endsWith("Extensions")) {
      const list = unionExtensionList(a[key], b[key]);
      if (list) merged[key] = list;
    }
  }
  const maxVideos = numericLimit(merged.maxVideos);
  const maxImages = numericLimit(merged.maxImages);
  const maxAudios = numericLimit(merged.maxAudios);
  merged.videos = Boolean(a.videos) || Boolean(b.videos) || (maxVideos != null && maxVideos > 0);
  merged.images = Boolean(a.images) || Boolean(b.images) || (maxImages != null && maxImages > 0);
  merged.audios = Boolean(a.audios) || Boolean(b.audios) || (maxAudios != null && maxAudios > 0);
  return merged;
}

function withHeightUnit(value) {
  const raw = String(value ?? "").trim();
  if (!raw) return raw;
  if (/[pk]$/i.test(raw)) return raw;
  return /^\d+$/.test(raw) ? `${raw}p` : raw;
}

function withDurationUnit(value) {
  if (typeof value === "number" && value > 0) return `${value}s`;
  const raw = String(value ?? "").trim();
  if (!raw) return raw;
  if (/s$/i.test(raw) || raw === "-1" || /^auto$/i.test(raw)) return raw;
  return /^\d+$/.test(raw) ? `${raw}s` : raw;
}

/** Map raw board/API model → capabilities (Canvas mapAiImageProviders / mapAiVideoProviders). */
function mapModelCapabilities(raw, { kind } = {}) {
  if (raw?.capabilities && typeof raw.capabilities === "object") {
    return { ...raw.capabilities };
  }
  const parameters = raw?.parameters;
  if (!parameters || typeof parameters !== "object") return undefined;

  if (kind === "image") {
    const rawInputImageMode = parameters.inputImageMode;
    const inputImageMode =
      rawInputImageMode === "singleImage" || rawInputImageMode === "multiImage"
        ? rawInputImageMode
        : undefined;
    return {
      ratios: parameters.ratios ?? [],
      resolutions: parameters.resolutions ?? [],
      qualities: (parameters.quality ?? []).map(String),
      defaultRatio: raw.defaultOptions?.aspectRatio,
      defaultResolution: raw.defaultOptions?.resolution,
      defaultQuality: raw.defaultOptions?.quality,
      maxPromptLength: parameters.maxPromptLength,
      maxInputImageCount: parameters.maxInputImageCount,
      inputImageMode,
      inputImagesOptional: Boolean(parameters.imageOptional),
      backgrounds: parameters.background ?? [],
    };
  }

  const hybridUploadsRef = parseHybridUploadsRef(parameters.supportHybridUploadsRef);
  const rawInputImageMode = parameters.inputImageMode;
  const inputImageMode =
    rawInputImageMode === "singleImage" ||
    rawInputImageMode === "startEndFrame" ||
    rawInputImageMode === "multiImage"
      ? rawInputImageMode
      : undefined;

  return {
    ratios: (parameters.ratios ?? []).map(String),
    resolutions: (parameters.resolutions ?? []).map((r) => withHeightUnit(r)),
    durations: (parameters.durations ?? [])
      .filter((d) => typeof d === "number" && d > 0)
      .map((d) => withDurationUnit(d)),
    supportsAutoDuration: parameters.enableAutoDuration === true,
    defaultRatio: raw.defaultOptions?.aspectRatio,
    defaultResolution:
      raw.defaultOptions?.resolution != null
        ? withHeightUnit(raw.defaultOptions.resolution)
        : undefined,
    defaultDuration:
      typeof raw.defaultOptions?.duration === "number" && raw.defaultOptions.duration > 0
        ? withDurationUnit(raw.defaultOptions.duration)
        : undefined,
    maxPromptLength: parameters.maxPromptLength,
    inputVideoLimits: parameters.inputVideoLimits,
    imageSpecLimits:
      parameters.imageSpecLimits && typeof parameters.imageSpecLimits === "object"
        ? parameters.imageSpecLimits
        : undefined,
    maxReferenceImageCount:
      parameters.maxRefImageCount ??
      parameters.maxRefCount ??
      (typeof hybridUploadsRef?.maxImages === "number" ? hybridUploadsRef.maxImages : undefined),
    inputImageMode,
    inputImagesOptional: Boolean(parameters.imageOptional),
    requirePrompt: parameters.requirePrompt ?? true,
    supportsNativeAudio: Boolean(parameters.nativeAudio),
    supportsHybridUploadsRef: Boolean(hybridUploadsRef),
    hybridUploadsRef,
  };
}

function normalizeProviderModels(providers, { kind, sourceBucket } = {}) {
  if (!Array.isArray(providers)) return [];
  return providers
    .filter((provider) => provider && provider.status !== 0)
    .map((provider) => ({
      providerId: provider.providerId,
      providerName: provider.providerName,
      logoS3Path: provider.logoS3Path || "",
      models: (provider.models ?? [])
        .filter((model) => model && model.status !== 0 && model.id)
        .map((model) => ({
          ...model,
          id: String(model.id),
          name: String(model.name || model.id),
          badges: Array.isArray(model.badges) ? model.badges : [],
          tags: Array.isArray(model.tags) ? model.tags : [],
          capabilities: mapModelCapabilities(model, { kind }),
          sourceBuckets: sourceBucket ? [sourceBucket] : model.sourceBuckets || [],
        })),
    }))
    .filter((provider) => provider.models.length > 0);
}

function mergeVideoProvidersForSelector(providerGroups) {
  const byProviderId = new Map();
  for (const group of providerGroups) {
    if (!Array.isArray(group)) continue;
    for (const provider of group) {
      if (!provider?.providerId) continue;
      const existing = byProviderId.get(provider.providerId);
      if (!existing) {
        byProviderId.set(provider.providerId, {
          ...provider,
          models: provider.models.map((model) => ({
            ...model,
            sourceBuckets: [...(model.sourceBuckets || [])],
          })),
        });
        continue;
      }
      const byId = new Map(existing.models.map((model) => [model.id, model]));
      for (const model of provider.models ?? []) {
        const prev = byId.get(model.id);
        if (!prev) {
          byId.set(model.id, {
            ...model,
            sourceBuckets: [...(model.sourceBuckets || [])],
          });
          continue;
        }
        const buckets = new Set([
          ...(prev.sourceBuckets || []),
          ...(model.sourceBuckets || []),
        ]);
        byId.set(model.id, {
          ...prev,
          // Keep first-seen display fields; union capabilities so Omni hybrid flags survive.
          capabilities: {
            ...(model.capabilities || {}),
            ...(prev.capabilities || {}),
            durations:
              prev.capabilities?.durations?.length
                ? prev.capabilities.durations
                : model.capabilities?.durations,
            resolutions:
              prev.capabilities?.resolutions?.length
                ? prev.capabilities.resolutions
                : model.capabilities?.resolutions,
            ratios:
              prev.capabilities?.ratios?.length
                ? prev.capabilities.ratios
                : model.capabilities?.ratios,
            supportsAutoDuration:
              Boolean(prev.capabilities?.supportsAutoDuration) ||
              Boolean(model.capabilities?.supportsAutoDuration),
            supportsHybridUploadsRef:
              Boolean(prev.capabilities?.supportsHybridUploadsRef) ||
              Boolean(model.capabilities?.supportsHybridUploadsRef),
            hybridUploadsRef: mergeHybridUploadsRef(
              prev.capabilities?.hybridUploadsRef,
              model.capabilities?.hybridUploadsRef,
            ),
          },
          sourceBuckets: [...buckets],
          tags: prev.tags?.length ? prev.tags : model.tags,
          pricing: prev.pricing || model.pricing,
          logoS3Path: prev.logoS3Path || model.logoS3Path || "",
        });
      }
      existing.models = [...byId.values()];
    }
  }
  return [...byProviderId.values()].map((provider) => ({
    ...provider,
    models: prioritizeKlingGroupModels(provider.models ?? []),
  }));
}

function flattenProviders(providers) {
  if (!Array.isArray(providers)) return [];
  const out = [];
  for (const provider of providers) {
    const providerLogo = String(provider.logoS3Path || "");
    for (const model of provider.models ?? []) {
      if (!model?.id) continue;
      out.push({
        id: String(model.id),
        label: String(model.name || model.id),
        providerId: String(provider.providerId || ""),
        providerName: String(provider.providerName || ""),
        // Canvas group header uses provider.logoS3Path
        providerLogoS3Path: providerLogo,
        // Canvas VideoModelSelector: model.logoS3Path ?? provider.logoS3Path
        logoS3Path: String(model.logoS3Path || providerLogo || ""),
        badges: Array.isArray(model.badges) ? model.badges : [],
        tags: Array.isArray(model.tags) ? model.tags : [],
        capabilities: model.capabilities,
        // Canvas creditCost reads model.pricing — keep through flatten.
        pricing:
          model.pricing && typeof model.pricing === "object" ? model.pricing : undefined,
        originPricing:
          model.originPricing && typeof model.originPricing === "object"
            ? model.originPricing
            : undefined,
        sourceBuckets: Array.isArray(model.sourceBuckets) ? model.sourceBuckets : [],
      });
    }
  }
  return out;
}

/**
 * Rebuild Canvas VideoProvider[] order from a flattened model list.
 * Group key = providerId (same as VideoModelSelector providers map).
 */
export function groupModelsByProvider(models) {
  const order = [];
  const byId = new Map();
  for (const model of Array.isArray(models) ? models : []) {
    if (!model?.id) continue;
    const providerId = String(
      model.providerId || model.providerName || model.id || "",
    ).trim();
    if (!providerId) continue;
    if (!byId.has(providerId)) {
      byId.set(providerId, {
        providerId,
        providerName: String(model.providerName || providerId),
        logoS3Path: String(model.providerLogoS3Path || model.logoS3Path || ""),
        models: [],
      });
      order.push(providerId);
    }
    const group = byId.get(providerId);
    if (!group.providerName && model.providerName) {
      group.providerName = String(model.providerName);
    }
    if (!group.logoS3Path) {
      group.logoS3Path = String(model.providerLogoS3Path || model.logoS3Path || "");
    }
    group.models.push(model);
  }
  return order.map((id) => byId.get(id));
}

function videoListFromConfig(config) {
  if (!config || typeof config !== "object") return [];
  const groups = VIDEO_DOCK_BUCKETS.map((key) =>
    normalizeProviderModels(config[key], { kind: "video", sourceBucket: key }),
  );
  return flattenProviders(mergeVideoProvidersForSelector(groups));
}

function imageListFromConfig(config) {
  if (!config || typeof config !== "object") return [];
  // Canvas TextToImage dock reads imageEdit for ref-image capacity.
  const edit = normalizeProviderModels(config.imageEdit, {
    kind: "image",
    sourceBucket: "imageEdit",
  });
  if (edit.length) return flattenProviders(edit);
  return flattenProviders(
    normalizeProviderModels(config.textToImage, {
      kind: "image",
      sourceBucket: "textToImage",
    }),
  );
}

function normalizeFlatList(remote) {
  if (!Array.isArray(remote)) return [];
  return remote
    .map((item) =>
      typeof item === "string"
        ? { id: item, label: item, sourceBuckets: [], capabilities: undefined }
        : {
            id: String(item.id || item.modelId || ""),
            label: String(item.label || item.name || item.id || ""),
            capabilities: item.capabilities || mapModelCapabilities(item, { kind: "video" }),
            sourceBuckets: Array.isArray(item.sourceBuckets) ? item.sourceBuckets : [],
            tags: Array.isArray(item.tags) ? item.tags : [],
            badges: Array.isArray(item.badges) ? item.badges : [],
            pricing:
              item.pricing && typeof item.pricing === "object" ? item.pricing : undefined,
            originPricing:
              item.originPricing && typeof item.originPricing === "object"
                ? item.originPricing
                : undefined,
            logoS3Path: String(item.logoS3Path || item.logo || ""),
            providerId: String(item.providerId || ""),
            providerName: String(item.providerName || ""),
            providerLogoS3Path: String(
              item.providerLogoS3Path || item.logoS3Path || item.logo || "",
            ),
          },
    )
    .filter((item) => item.id);
}

/** Canvas getVideoModelLogoUrl — CDN host + relative S3 key. */
export function getModelLogoUrl(s3Path) {
  if (!s3Path) return "";
  const path = String(s3Path).trim();
  if (!path) return "";
  if (path.startsWith("http") || path.startsWith("/")) return path;
  if (path.startsWith("ai-image-creation/") || path.startsWith("model-logo/")) {
    return `/${path}`;
  }
  const host = "https://topview-frontend.topviewai.app";
  return `${host}/${path.replace(/^\//, "")}`;
}

/**
 * GPT / Midjourney / Grok / FLUX assets are white glyphs on transparent PNG.
 * Light chrome needs an ink filter (same file — no alternate asset).
 */
export function isInkOnLightModelLogo(s3Path) {
  const path = String(s3Path || "").trim().toLowerCase();
  if (!path) return false;
  // Filename / path segment: openai.png, midjourney.png, grok.png, flux.png
  if (/(^|\/)(openai|midjourney|grok|flux)(\.[a-z0-9]+)?(\?|#|$)/i.test(path)) {
    return true;
  }
  // Provider / model id fallbacks if path is a full CDN URL without basename match
  return /(^|\/|[-_])(openai|gpt-image|midjourney|grok|flux)([-_.]|$)/i.test(path);
}


const BUCKET_TO_CANVAS = {
  image_edit: "imageEdit",
  text_to_image: "textToImage",
  text_to_video: "textToVideo",
  image_to_video: "imageToVideo",
  video_edit: "videoEdit",
};

function durationsFromOptions(values, kind) {
  if (!Array.isArray(values)) return undefined;
  if (kind !== "video") return values;
  return values.map((d) => {
    if (typeof d === "number" && d > 0) return `${d}s`;
    const text = String(d).trim();
    if (!text || text === "-1" || /^auto$/i.test(text)) return text;
    return /s$/i.test(text) ? text : `${text}s`;
  });
}

function rawFromPluginModel(model, kind) {
  const options = model?.submitParameterOptions || {};
  const parameters = {
    ...(model?.parameters && typeof model.parameters === "object" ? model.parameters : {}),
  };
  if (parameters.ratios == null && options.aspectRatio) parameters.ratios = options.aspectRatio;
  if (parameters.resolutions == null && options.resolution) parameters.resolutions = options.resolution;
  if (parameters.durations == null && options.duration) parameters.durations = options.duration;
  if (parameters.quality == null && options.quality) parameters.quality = options.quality;
  if (parameters.background == null && options.background) parameters.background = options.background;
  if (parameters.inputImageMode == null && model.inputImageMode) parameters.inputImageMode = model.inputImageMode;
  if (parameters.maxInputImageCount == null && model.maxInputImageCount != null) {
    parameters.maxInputImageCount = model.maxInputImageCount;
  }
  if (parameters.enableAutoDuration == null && model.enableAutoDuration != null) {
    parameters.enableAutoDuration = model.enableAutoDuration;
  }
  return {
    id: String(model.submitModel || model.id || ""),
    name: String(model.displayName || model.name || model.submitModel || model.id || ""),
    status: model.status,
    disabled: model.disabled,
    defaultOptions: model.defaultSubmitParameters || model.defaultOptions,
    parameters,
    pricing: model.pricing,
    originPricing: model.originPricing,
    badges: model.badges,
    tags: model.tags,
    logoS3Path: model.logoS3Path,
    providerId: model.providerId,
    providerName: model.providerName,
  };
}

function flattenPluginBucket(bucket, { kind, sourceBucket } = {}) {
  const models = Array.isArray(bucket?.models) ? bucket.models : Array.isArray(bucket) ? bucket : [];
  return models
    .filter((model) => {
      const id = model?.submitModel || model?.id;
      return id && !model.disabled && String(model.status) !== "0";
    })
    .map((model) => {
      const raw = rawFromPluginModel(model, kind);
      const capabilities = model.capabilities && typeof model.capabilities === "object"
        ? { ...model.capabilities }
        : mapModelCapabilities(raw, { kind });
      if (kind === "video" && capabilities && Array.isArray(capabilities.durations) === false) {
        const fromOptions = durationsFromOptions(model.submitParameterOptions?.duration, "video");
        if (fromOptions) capabilities.durations = fromOptions;
      }
      const buckets = Array.isArray(model.sourceBuckets) && model.sourceBuckets.length
        ? [...model.sourceBuckets]
        : sourceBucket ? [sourceBucket] : [];
      return {
        id: raw.id,
        label: raw.name,
        submitModel: raw.id,
        displayName: raw.name,
        providerId: String(model.providerId || raw.providerId || ""),
        providerName: String(model.providerName || raw.providerName || ""),
        providerLogoS3Path: String(model.providerLogoS3Path || model.logoS3Path || ""),
        logoS3Path: String(model.logoS3Path || model.providerLogoS3Path || ""),
        badges: Array.isArray(model.badges) ? model.badges : [],
        tags: Array.isArray(model.tags) ? model.tags : [],
        capabilities,
        pricing: model.pricing && typeof model.pricing === "object" ? model.pricing : undefined,
        originPricing: model.originPricing && typeof model.originPricing === "object" ? model.originPricing : undefined,
        sourceBuckets: buckets,
        preferred: Boolean(model.preferred),
        defaultSubmitParameters: model.defaultSubmitParameters || model.defaultOptions,
        submitParameterOptions: model.submitParameterOptions,
        inputImageMode: model.inputImageMode || capabilities?.inputImageMode,
        maxInputImageCount: model.maxInputImageCount ?? capabilities?.maxInputImageCount,
      };
    })
    .filter((item) => item.id);
}

function mergeFlatVideoLists(lists) {
  const byId = new Map();
  const order = [];
  for (const list of lists) {
    for (const model of list || []) {
      const prev = byId.get(model.id);
      if (!prev) {
        byId.set(model.id, { ...model, sourceBuckets: [...(model.sourceBuckets || [])] });
        order.push(model.id);
        continue;
      }
      const buckets = new Set([...(prev.sourceBuckets || []), ...(model.sourceBuckets || [])]);
      byId.set(model.id, {
        ...prev,
        capabilities: {
          ...(model.capabilities || {}),
          ...(prev.capabilities || {}),
          durations: prev.capabilities?.durations?.length ? prev.capabilities.durations : model.capabilities?.durations,
          resolutions: prev.capabilities?.resolutions?.length ? prev.capabilities.resolutions : model.capabilities?.resolutions,
          ratios: prev.capabilities?.ratios?.length ? prev.capabilities.ratios : model.capabilities?.ratios,
          supportsAutoDuration: Boolean(prev.capabilities?.supportsAutoDuration) || Boolean(model.capabilities?.supportsAutoDuration),
          supportsHybridUploadsRef: Boolean(prev.capabilities?.supportsHybridUploadsRef) || Boolean(model.capabilities?.supportsHybridUploadsRef),
          hybridUploadsRef: mergeHybridUploadsRef(prev.capabilities?.hybridUploadsRef, model.capabilities?.hybridUploadsRef),
        },
        sourceBuckets: [...buckets],
        pricing: prev.pricing || model.pricing,
        originPricing: prev.originPricing || model.originPricing,
        tags: prev.tags?.length ? prev.tags : model.tags,
        badges: prev.badges?.length ? prev.badges : model.badges,
        logoS3Path: prev.logoS3Path || model.logoS3Path || "",
        providerId: prev.providerId || model.providerId || "",
        providerName: prev.providerName || model.providerName || "",
        providerLogoS3Path: prev.providerLogoS3Path || model.providerLogoS3Path || model.logoS3Path || "",
      });
    }
  }
  return order.map((id) => byId.get(id));
}

function flattenVideoCatalog(data) {
  const dock = mergeFlatVideoLists([
    flattenPluginBucket(data.image_to_video || data.imageToVideo, { kind: "video", sourceBucket: "imageToVideo" }),
    flattenPluginBucket(data.video_edit || data.videoEdit, { kind: "video", sourceBucket: "videoEdit" }),
  ]);
  const textOnly = flattenPluginBucket(data.text_to_video || data.textToVideo, {
    kind: "video",
    sourceBucket: "textToVideo",
  });
  if (!textOnly.length) return dock;
  const byId = new Map(textOnly.map((model) => [model.id, model]));
  // Union textToVideo onto exact-id dock members so text-only tabs keep working.
  // Do not append textToVideo-only rows — they are not in the Canvas dock list.
  return dock.map((model) => {
    const extra = byId.get(model.id);
    if (!extra) return model;
    const buckets = new Set([...(model.sourceBuckets || []), ...(extra.sourceBuckets || [])]);
    return {
      ...model,
      sourceBuckets: [...buckets],
      capabilities: {
        ...(extra.capabilities || {}),
        ...(model.capabilities || {}),
        durations: model.capabilities?.durations?.length ? model.capabilities.durations : extra.capabilities?.durations,
        resolutions: model.capabilities?.resolutions?.length ? model.capabilities.resolutions : extra.capabilities?.resolutions,
        ratios: model.capabilities?.ratios?.length ? model.capabilities.ratios : extra.capabilities?.ratios,
        supportsAutoDuration: Boolean(model.capabilities?.supportsAutoDuration) || Boolean(extra.capabilities?.supportsAutoDuration),
        supportsHybridUploadsRef: Boolean(model.capabilities?.supportsHybridUploadsRef) || Boolean(extra.capabilities?.supportsHybridUploadsRef),
        hybridUploadsRef: mergeHybridUploadsRef(model.capabilities?.hybridUploadsRef, extra.capabilities?.hybridUploadsRef),
      },
    };
  });
}

function flattenImageCatalog(data) {
  const image = flattenPluginBucket(data.image_edit || data.imageEdit, {
    kind: "image",
    sourceBucket: "imageEdit",
  });
  const textImage = flattenPluginBucket(data.text_to_image || data.textToImage, {
    kind: "image",
    sourceBucket: "textToImage",
  });
  return image.length ? image : textImage;
}

/**
 * Install the live Canvas dialog catalog (publicModels / getAi*Config).
 * Never treats missing buckets as fatal if at least one usable image or video
 * list exists; empty lists stay empty — callers must show retry rather than
 * a static snapshot. Board catalogs are not accepted as a second source.
 */
export function installLiveCreationCatalog(catalog) {
  const data = catalog && typeof catalog === "object" ? catalog : {};
  const image = flattenImageCatalog(data);
  const video = flattenVideoCatalog(data);
  cache.image = image;
  cache.video = video;
  cache.catalog = data;
  return {
    image: cache.image || [],
    video: cache.video || [],
  };
}

export function hasLiveCreationCatalog() {
  return Boolean((cache.image && cache.image.length) || (cache.video && cache.video.length));
}

/** Live lists only. Empty means the catalog is missing or failed — not a stub success. */
export async function loadCreationModels(mode) {
  const key = mode === "video" ? "video" : "image";
  return Array.isArray(cache[key]) ? cache[key] : [];
}

export function clearCreationModelCache() {
  cache.image = null;
  cache.video = null;
  cache.catalog = null;
  catalogStatus = "idle";
  catalogGeneration += 1;
}

export function beginCatalogLoad() {
  catalogGeneration += 1;
  catalogStatus = "pending";
  return catalogGeneration;
}

export function commitCatalogLoad(generation, next) {
  if (generation !== catalogGeneration) return false;
  if (next !== "ready" && next !== "failed") throw new Error("commitCatalogLoad requires ready or failed");
  catalogStatus = next;
  return true;
}

export function isCatalogReady() {
  return catalogStatus === "ready";
}

export function isCatalogPending() {
  return catalogStatus === "pending";
}

export function getCatalogStatus() {
  return catalogStatus;
}

export function getCatalogGeneration() {
  return catalogGeneration;
}

/**
 * Live catalog refresh with a generation token. A failed or in-flight refresh
 * does not clear a previously displayed catalog, but it is not "ready" for
 * submit until this generation commits success. Stale responses are ignored.
 * Only the main-site Canvas dialog catalog (fetchPublicModels / publicModels)
 * is installed. fetchBoardCatalog is ignored when provided, so Board video
 * members cannot split or restyle the list. Public failure is a failed
 * refresh — there is no Board fallback.
 */
export async function refreshLiveCatalog({ fetchPublicModels } = {}) {
  const version = beginCatalogLoad();
  try {
    const published = await fetchPublicModels?.();
    if (version !== catalogGeneration) return { stale: true, ready: false, generation: version };
    const installed = installLiveCreationCatalog(published || {});
    if (!installed.image.length && !installed.video.length) throw new Error("empty catalog");
    if (!commitCatalogLoad(version, "ready")) return { stale: true, ready: false, generation: version };
    return {
      stale: false,
      ready: true,
      generation: version,
      installed: { image: cache.image || [], video: cache.video || [] },
    };
  } catch (error) {
    const committed = commitCatalogLoad(version, "failed");
    return { stale: !committed, ready: false, failed: committed, error, generation: version };
  }
}

export const VIDEO_MODEL_SOURCE = {
  buckets: [...VIDEO_DOCK_BUCKETS],
  note: "Video selector follows the Canvas AIVideo dock: merge imageToVideo + videoEdit by exact id. textToVideo is unioned onto the same ids only and is not listed on its own. Live main-site catalog only; no Board mix-in and no static snapshot.",
};

export const IMAGE_MODEL_SOURCE = {
  bucket: "imageEdit",
  note: "Canvas TextToImage dock uses imageEdit for reference-image capacity",
};
