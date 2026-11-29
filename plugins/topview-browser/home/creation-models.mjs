/**
 * Creation model lists — same source family as Canvas TextToImage / AIVideo.
 *
 * Live catalog only: the homepage installs the result of the existing
 * boardCall("catalog") → guest tRPC publicModels() path. Static JSON is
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
            hybridUploadsRef:
              prev.capabilities?.hybridUploadsRef || model.capabilities?.hybridUploadsRef,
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
          hybridUploadsRef: prev.capabilities?.hybridUploadsRef || model.capabilities?.hybridUploadsRef,
        },
        sourceBuckets: [...buckets],
        pricing: prev.pricing || model.pricing,
        originPricing: prev.originPricing || model.originPricing,
        tags: prev.tags?.length ? prev.tags : model.tags,
        badges: prev.badges?.length ? prev.badges : model.badges,
        logoS3Path: prev.logoS3Path || model.logoS3Path || "",
      });
    }
  }
  return order.map((id) => byId.get(id));
}

/**
 * Install the live plugin catalog (boardCall + guest tRPC). Never treats
 * missing buckets as fatal if at least one usable image or video list exists;
 * empty lists stay empty — callers must show retry rather than a static snapshot.
 */
export function installLiveCreationCatalog(catalog) {
  const data = catalog && typeof catalog === "object" ? catalog : {};
  const image = flattenPluginBucket(data.image_edit || data.imageEdit, {
    kind: "image",
    sourceBucket: "imageEdit",
  });
  const textImage = flattenPluginBucket(data.text_to_image || data.textToImage, {
    kind: "image",
    sourceBucket: "textToImage",
  });
  cache.image = image.length ? image : textImage;
  cache.video = mergeFlatVideoLists([
    flattenPluginBucket(data.image_to_video || data.imageToVideo, { kind: "video", sourceBucket: "imageToVideo" }),
    flattenPluginBucket(data.video_edit || data.videoEdit, { kind: "video", sourceBucket: "videoEdit" }),
    flattenPluginBucket(data.text_to_video || data.textToVideo, { kind: "video", sourceBucket: "textToVideo" }),
  ]);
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
 * Guest publicModels() success and a Board catalog kept after a public merge
 * failure remain valid ready results.
 */
export async function refreshLiveCatalog({ fetchBoardCatalog, fetchPublicModels } = {}) {
  const version = beginCatalogLoad();
  try {
    let result;
    try { result = await fetchBoardCatalog?.(); } catch { /* Guest hosts have no Board grant. */ }
    if (!result?.image_edit?.models?.length) {
      result = await fetchPublicModels?.();
    }
    if (version !== catalogGeneration) return { stale: true, ready: false, generation: version };
    const installed = installLiveCreationCatalog(result || {});
    if (!installed.image.length && !installed.video.length) throw new Error("empty catalog");
    if (result?.image_edit?.models?.length && typeof fetchPublicModels === "function") {
      try {
        const published = await fetchPublicModels();
        if (version !== catalogGeneration) return { stale: true, ready: false, generation: version };
        const merged = {
          ...(published || {}),
          ...result,
          image_edit: result.image_edit,
          text_to_video: result.text_to_video?.models?.length ? result.text_to_video : published?.text_to_video,
          image_to_video: result.image_to_video?.models?.length ? result.image_to_video : published?.image_to_video,
          video_edit: result.video_edit?.models?.length ? result.video_edit : published?.video_edit,
          text_to_image: result.text_to_image?.models?.length ? result.text_to_image : published?.text_to_image,
        };
        installLiveCreationCatalog(merged);
      } catch {
        /* Keep the authorized Board catalog even if the public video buckets fail. */
      }
    }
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
  buckets: [...VIDEO_DOCK_BUCKETS, "textToVideo"],
  note: "Video selector merges imageToVideo + videoEdit and keeps textToVideo tagged for text-only use. Live catalog only; no static snapshot.",
};

export const IMAGE_MODEL_SOURCE = {
  bucket: "imageEdit",
  note: "Canvas TextToImage dock uses imageEdit for reference-image capacity",
};
