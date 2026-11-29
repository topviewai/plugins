/**
 * Upload slots + video mode tabs — mirrored from Canvas origin/master:
 *   packages/widget/src/panels/AIVideo/utils/videoUploadLayout.ts
 *   packages/widget/src/panels/AIVideo/utils/videoModelDefaults.ts (VIDEO_MODE_TABS)
 *   packages/widget/src/panels/AIVideo/index.tsx (initialTab, modeOptions)
 *   packages/widget/src/panels/hooks/useImageCapability.ts
 *
 * Baseline commit: origin/master @ 7e6a10a02
 */

export const VideoUploadLayout = {
  SINGLE_FRAME: "single-frame",
  FIRST_END_FRAMES: "first-end-frames",
  REFERENCE_IMAGES: "reference-images",
  OMNI_REFERENCE: "omni-reference",
  NONE: "none",
};

const IMAGE_ACCEPT = "image/png,image/jpeg,image/webp,image/gif,.png,.jpg,.jpeg,.webp,.gif";
const VIDEO_ACCEPT = "video/mp4,video/webm,video/quicktime,.mp4,.webm,.mov";
const AUDIO_ACCEPT = "audio/mpeg,audio/wav,audio/mp4,audio/aac,.mp3,.wav,.m4a,.aac";

/** Canvas omniMediaAccept pipeline whitelist (effective accept = model ∩ pipeline). */
const PIPELINE_IMAGE_EXTS = [".jpg", ".jpeg", ".png"];
const PIPELINE_VIDEO_EXTS = [".mp4"];
const PIPELINE_AUDIO_EXTS = [".mp3", ".wav", ".m4a"];

/** Canvas AIVideo/constants.ts OMNI_REFERENCE_LIMITS fallbacks */
const OMNI_FALLBACK = {
  maxTotal: 12,
  maxVideos: 3,
  maxImages: 9,
  maxAudios: 3,
  videoMaxTotalDurationSec: 15.2,
  videoMinDurationSec: 2,
  videoMaxFileSizeBytes: 50 * 1024 * 1024,
  videoMaxWidth: 2100,
  videoMaxHeight: 2100,
  imageMinResolution: 350,
  imageMaxResolution: 7680,
  imageMaxFileSizeBytes: 50 * 1024 * 1024,
  audioMaxTotalDurationSec: 15,
  audioMinDurationSec: 2,
};

/** Canvas AIVideo/constants.ts (fallback only when model has no durations) */
export const CANVAS_VIDEO_RATIOS = ["16:9", "9:16", "1:1", "4:3", "3:4"];
export const CANVAS_VIDEO_RESOLUTIONS = ["720p", "1080p"];
export const CANVAS_VIDEO_DURATIONS = ["4s", "5s", "6s", "8s"];
/** Seedance 2.5 live config: durations 4..30 */
export const CANVAS_VIDEO_DURATION_RANGE = Array.from({ length: 27 }, (_, i) => `${i + 4}s`);
export const CANVAS_IMAGE_RATIOS = ["1:1", "16:9", "9:16", "4:3", "3:4"];
export const CANVAS_IMAGE_RESOLUTIONS = ["1K", "2K", "4K"];

/** Positive-second options for DurationSlider (never include Auto `-1`). */
export function resolvePositiveDurations(model) {
  const configured = (model?.capabilities?.durations || [])
    .map((d) => String(d).trim())
    .filter((d) => d && d !== "-1" && !/^auto$/i.test(d));
  if (configured.length) return configured;
  return [];
}

export function modelSupportsAutoDuration(model) {
  return model?.capabilities?.supportsAutoDuration === true;
}

function parseDurationSecondsLocal(duration) {
  const match = String(duration || "").match(/(\d+)/);
  if (!match) return 0;
  const n = Number.parseInt(match[1], 10);
  return Number.isFinite(n) && n > 0 ? n : 0;
}

/** Initial video duration = max allowed positive duration for the model. */
export function pickMaxPositiveDuration(durations) {
  const list = Array.isArray(durations) ? durations : [];
  if (!list.length) return "";
  let best = list[0];
  let bestSec = parseDurationSecondsLocal(best);
  for (const item of list) {
    const sec = parseDurationSecondsLocal(item);
    if (sec > bestSec) {
      best = item;
      bestSec = sec;
    }
  }
  return best;
}

/**
 * Ratios from model capabilities (Canvas useImageCapability / AIVideo).
 * Fallback constants only when the model has no ratios configured.
 */
export function resolveModelRatios(mode, model) {
  const fromModel = (model?.capabilities?.ratios || [])
    .map((r) => String(r).trim())
    .filter(Boolean);
  if (fromModel.length) return fromModel;
  return [];
}

/**
 * Resolutions from model capabilities — same source as Canvas
 * TextToImagePanel (`capability.resolutions`) / AIVideo (`resolveModelResolutions`).
 * Fallback constants only when the model has no resolutions configured.
 */
export function resolveModelResolutions(mode, model) {
  const fromModel = (model?.capabilities?.resolutions || [])
    .map((r) => String(r).trim())
    .filter(Boolean);
  if (fromModel.length) return fromModel;
  return [];
}

function parseRatioValue(value) {
  const [rawW, rawH] = String(value).split(":");
  const w = Number(rawW);
  const h = Number(rawH);
  if (!Number.isFinite(w) || !Number.isFinite(h) || w <= 0 || h <= 0) return null;
  return w / h;
}

/** Prefer 16:9; else closest available (Canvas pickClosestModelRatio). */
export function pickPreferredRatio(ratios, preferred = "16:9") {
  const list = Array.isArray(ratios) ? ratios : [];
  if (!list.length) return preferred;
  if (list.includes(preferred)) return preferred;
  const target = parseRatioValue(preferred);
  if (target == null) return list[0];
  let closest = list[0];
  let closestDiff = Number.POSITIVE_INFINITY;
  for (const ratio of list) {
    const value = parseRatioValue(ratio);
    if (value == null) continue;
    const diff = Math.abs(Math.log(value / target));
    if (diff < closestDiff) {
      closest = ratio;
      closestDiff = diff;
    }
  }
  return closest;
}

/**
 * Parse resolution rank for closeness (720p → 720, 2K → ~1080-ish via *540 like Canvas).
 */
function parseResolutionValue(value) {
  const normalized = String(value || "").trim().toLowerCase();
  const pixels = /^(\d+(?:\.\d+)?)p$/.exec(normalized);
  if (pixels) return Number(pixels[1]);
  const kilo = /^(\d+(?:\.\d+)?)k$/.exec(normalized);
  if (kilo) return Number(kilo[1]) * 540;
  return null;
}

/**
 * Prefer exact match (1080p / 2K). If missing: closest available,
 * tie-break toward the higher tier（用户：最接近的最高档）.
 */
export function pickPreferredResolution(resolutions, preferred) {
  const list = Array.isArray(resolutions) ? resolutions : [];
  if (!list.length) return preferred;
  if (list.includes(preferred)) return preferred;
  const target = parseResolutionValue(preferred);
  if (target == null) {
    // Prefer lexicographic/numeric max among list when preferred unparsable
    return list[list.length - 1];
  }
  const candidates = list
    .map((resolution) => ({ resolution, value: parseResolutionValue(resolution) }))
    .filter((item) => item.value != null)
    .sort((a, b) => {
      const da = Math.abs(Math.log(a.value / target));
      const db = Math.abs(Math.log(b.value / target));
      if (da !== db) return da - db;
      return b.value - a.value; // higher tier on tie
    });
  return candidates[0]?.resolution || list[list.length - 1] || preferred;
}

function positiveInt(value, fallback = 0) {
  return typeof value === "number" && Number.isFinite(value) && value > 0
    ? Math.floor(value)
    : fallback;
}

function optionalPositive(value) {
  return typeof value === "number" && Number.isFinite(value) && value > 0
    ? value
    : undefined;
}

function normalizeExtensionList(values) {
  if (!Array.isArray(values) || !values.length) return [];
  const seen = new Set();
  const result = [];
  for (const value of values) {
    const trimmed = String(value || "")
      .trim()
      .toLowerCase();
    if (!trimmed) continue;
    const ext = trimmed.startsWith(".") ? trimmed : `.${trimmed}`;
    if (ext === "." || seen.has(ext)) continue;
    seen.add(ext);
    result.push(ext);
  }
  return result;
}

/** Canvas resolveEffectiveExtensions: model ∩ pipeline, else pipeline. */
function resolveEffectiveExtensions(modelExtensions, pipelineExtensions) {
  const model = normalizeExtensionList(modelExtensions);
  const pipeline = normalizeExtensionList(pipelineExtensions);
  if (!model.length) return [...pipeline];
  const intersect = pipeline.filter((ext) => model.includes(ext));
  return intersect.length ? intersect : [...pipeline];
}

function acceptFromExtensions(exts, fallback) {
  const list = normalizeExtensionList(exts);
  if (!list.length) return fallback;
  return list.join(",");
}

function imageLimitsFromSpec(spec) {
  const source = spec && typeof spec === "object" ? spec : {};
  return {
    imageMinResolution: OMNI_FALLBACK.imageMinResolution,
    imageMaxResolution: OMNI_FALLBACK.imageMaxResolution,
    imageMaxFileSizeBytes:
      optionalPositive(source.maxFileSize) ?? OMNI_FALLBACK.imageMaxFileSizeBytes,
    imageMinWidth: optionalPositive(source.minWidth),
    imageMaxWidth: optionalPositive(source.maxWidth),
    imageMinHeight: optionalPositive(source.minHeight),
    imageMaxHeight: optionalPositive(source.maxHeight),
    imageMinAspectRatio: optionalPositive(source.minAspectRatio),
    imageMaxAspectRatio: optionalPositive(source.maxAspectRatio),
    requireSameAspectRatio: source.requireSameAspectRatio === true,
    maxTotalFileSizeBytes: optionalPositive(source.maxTotalFileSize),
    allowedImageExtensions: [...PIPELINE_IMAGE_EXTS],
  };
}

/** Canvas useImageCapability: maxInputImageCount ?? 1 */
export function resolveImageMediaPlan(model) {
  const cap = model?.capabilities || {};
  const maxImages = positiveInt(cap.maxInputImageCount, 1);
  const imageLimits = imageLimitsFromSpec(cap.imageSpecLimits);
  return {
    layout: VideoUploadLayout.REFERENCE_IMAGES,
    allowsImages: maxImages > 0,
    allowsVideos: false,
    allowsAudios: false,
    maxImages,
    maxVideos: 0,
    maxAudios: 0,
    maxTotal: maxImages,
    ...imageLimits,
    accept: acceptFromExtensions(imageLimits.allowedImageExtensions, IMAGE_ACCEPT),
    slots: maxImages > 0 ? [{ kind: "image", role: "reference", label: "Reference" }] : [],
  };
}

function resolveVideoUploadLayout(tab, capabilities) {
  if (tab === "video-edit") return VideoUploadLayout.OMNI_REFERENCE;
  if (tab === "text-to-video") return VideoUploadLayout.NONE;
  switch (capabilities?.inputImageMode) {
    case "multiImage":
      return VideoUploadLayout.REFERENCE_IMAGES;
    case "singleImage":
      return VideoUploadLayout.SINGLE_FRAME;
    default:
      return VideoUploadLayout.FIRST_END_FRAMES;
  }
}

function resolveNonHybridImageLimit(capabilities) {
  const mode = capabilities?.inputImageMode;
  const maxRef = capabilities?.maxReferenceImageCount;
  if (mode === "startEndFrame") return { allowed: true, max: 2 };
  if (mode === "multiImage") {
    // Canvas omniReferenceLimits: multiImage fallback is 7 when maxRef missing.
    return { allowed: true, max: positiveInt(maxRef, 7) || 7 };
  }
  if (mode === "singleImage") return { allowed: true, max: 1 };
  if (typeof maxRef === "number" && maxRef > 0) {
    return { allowed: true, max: Math.floor(maxRef) };
  }
  return { allowed: false, max: 0 };
}

/**
 * Canvas resolveHybridTypeLimit: only maxCount > 0 means allowed.
 * Boolean flags like `audios: true` are NOT authoritative.
 */
function resolveHybridTypeLimit(maxCount) {
  if (typeof maxCount === "number" && Number.isFinite(maxCount) && maxCount > 0) {
    return { allowed: true, max: Math.floor(maxCount) };
  }
  return { allowed: false, max: 0 };
}

function applyImagesOnlyScope(limits) {
  return {
    ...limits,
    allowsVideos: false,
    maxVideos: 0,
    allowsAudios: false,
    maxAudios: 0,
    maxTotal: limits.maxImages,
  };
}

function limitsFromFallback() {
  return {
    allowsImages: true,
    allowsVideos: true,
    allowsAudios: true,
    maxTotal: OMNI_FALLBACK.maxTotal,
    maxImages: OMNI_FALLBACK.maxImages,
    maxVideos: OMNI_FALLBACK.maxVideos,
    maxAudios: OMNI_FALLBACK.maxAudios,
    videoMaxTotalDurationSec: OMNI_FALLBACK.videoMaxTotalDurationSec,
    videoMinDurationSec: OMNI_FALLBACK.videoMinDurationSec,
    videoMaxDurationSec: OMNI_FALLBACK.videoMaxTotalDurationSec,
    videoMaxFileSizeBytes: OMNI_FALLBACK.videoMaxFileSizeBytes,
    videoMaxWidth: OMNI_FALLBACK.videoMaxWidth,
    videoMaxHeight: OMNI_FALLBACK.videoMaxHeight,
    audioMaxTotalDurationSec: OMNI_FALLBACK.audioMaxTotalDurationSec,
    audioMinDurationSec: OMNI_FALLBACK.audioMinDurationSec,
    audioMaxDurationSec: OMNI_FALLBACK.audioMaxTotalDurationSec,
    imageMinResolution: OMNI_FALLBACK.imageMinResolution,
    imageMaxResolution: OMNI_FALLBACK.imageMaxResolution,
    imageMaxFileSizeBytes: OMNI_FALLBACK.imageMaxFileSizeBytes,
    allowedImageExtensions: [...PIPELINE_IMAGE_EXTS],
    allowedVideoExtensions: [...PIPELINE_VIDEO_EXTS],
    allowedAudioExtensions: [...PIPELINE_AUDIO_EXTS],
  };
}

/** Canvas resolveOmniReferenceLimits — full duration/size/geometry/ext limits. */
function resolveOmniLimits(model, { imagesOnly = false } = {}) {
  const cap = model?.capabilities || {};
  const hybrid = cap.hybridUploadsRef;
  const supportsHybrid = cap.supportsHybridUploadsRef === true && hybrid;
  const inputVideoLimits = cap.inputVideoLimits;
  const fallback = limitsFromFallback();

  if (!supportsHybrid) {
    const imageLimit = resolveNonHybridImageLimit(cap);
    const videoMaxDurationSec =
      optionalPositive(inputVideoLimits?.maxDuration) ?? fallback.videoMaxDurationSec;
    const videoMinDurationSec =
      optionalPositive(inputVideoLimits?.minDuration) ?? fallback.videoMinDurationSec;
    const videoMaxWidth =
      optionalPositive(inputVideoLimits?.maxWidth) ??
      optionalPositive(inputVideoLimits?.maxResolution) ??
      fallback.videoMaxWidth;
    const videoMaxHeight =
      optionalPositive(inputVideoLimits?.maxHeight) ??
      optionalPositive(inputVideoLimits?.maxResolution) ??
      fallback.videoMaxHeight;
    const nonHybrid = {
      ...fallback,
      allowsImages: imageLimit.allowed,
      maxImages: imageLimit.max,
      allowsVideos: true,
      maxVideos: 1,
      allowsAudios: false,
      maxAudios: 0,
      maxTotal: Math.max(1, 1 + imageLimit.max),
      videoMaxDurationSec,
      videoMinDurationSec,
      videoMaxTotalDurationSec: videoMaxDurationSec,
      videoMaxWidth,
      videoMaxHeight,
      videoMinWidth: optionalPositive(inputVideoLimits?.minWidth),
      videoMinHeight: optionalPositive(inputVideoLimits?.minHeight),
      videoMaxFileSizeBytes:
        optionalPositive(inputVideoLimits?.maxFileSize) ?? fallback.videoMaxFileSizeBytes,
    };
    return imagesOnly ? applyImagesOnlyScope(nonHybrid) : nonHybrid;
  }

  const imageLimit = resolveHybridTypeLimit(hybrid.maxImages);
  const videoLimit = resolveHybridTypeLimit(hybrid.maxVideos);
  const audioLimit = resolveHybridTypeLimit(hybrid.maxAudios);
  const videoMaxTotalDurationSec =
    optionalPositive(hybrid.maxTotalVideoDuration) ?? fallback.videoMaxTotalDurationSec;
  const audioMaxTotalDurationSec =
    optionalPositive(hybrid.maxTotalAudioDuration) ?? fallback.audioMaxTotalDurationSec;
  const modelImageExts = normalizeExtensionList(hybrid.allowedImageExtensions);
  const modelVideoExts = normalizeExtensionList(hybrid.allowedVideoExtensions);
  const modelAudioExts = normalizeExtensionList(hybrid.allowedAudioExtensions);
  const hybridLimits = {
    allowsImages: imageLimit.allowed,
    allowsVideos: videoLimit.allowed,
    allowsAudios: audioLimit.allowed,
    maxTotal: positiveInt(hybrid.maxTotal, fallback.maxTotal) || fallback.maxTotal,
    maxImages: imageLimit.max,
    maxVideos: videoLimit.max,
    maxAudios: audioLimit.max,
    videoMaxTotalDurationSec,
    videoMinDurationSec:
      optionalPositive(hybrid.minVideoDuration) ?? fallback.videoMinDurationSec,
    videoMaxDurationSec:
      optionalPositive(hybrid.maxVideoDuration) ?? videoMaxTotalDurationSec,
    videoMaxFileSizeBytes:
      optionalPositive(hybrid.maxVideoFileSize) ?? fallback.videoMaxFileSizeBytes,
    videoMaxWidth: optionalPositive(hybrid.maxVideoWidth) ?? fallback.videoMaxWidth,
    videoMaxHeight: optionalPositive(hybrid.maxVideoHeight) ?? fallback.videoMaxHeight,
    videoMinWidth: optionalPositive(hybrid.minVideoWidth),
    videoMinHeight: optionalPositive(hybrid.minVideoHeight),
    videoMinPixels: optionalPositive(hybrid.minVideoPixels),
    videoMaxPixels: optionalPositive(hybrid.maxVideoPixels),
    videoMinAspectRatio: optionalPositive(hybrid.minVideoAspectRatio),
    videoMaxAspectRatio: optionalPositive(hybrid.maxVideoAspectRatio),
    audioMaxTotalDurationSec,
    audioMinDurationSec:
      optionalPositive(hybrid.minAudioDuration) ?? fallback.audioMinDurationSec,
    audioMaxDurationSec:
      optionalPositive(hybrid.maxAudioDuration) ?? audioMaxTotalDurationSec,
    audioMaxFileSizeBytes: optionalPositive(hybrid.maxAudioFileSize),
    imageMinResolution: fallback.imageMinResolution,
    imageMaxResolution: fallback.imageMaxResolution,
    imageMaxFileSizeBytes:
      optionalPositive(hybrid.maxImageFileSize) ?? fallback.imageMaxFileSizeBytes,
    maxTotalFileSizeBytes: optionalPositive(hybrid.maxTotalFileSize),
    allowedImageExtensions: resolveEffectiveExtensions(
      modelImageExts,
      PIPELINE_IMAGE_EXTS,
    ),
    allowedVideoExtensions: resolveEffectiveExtensions(
      modelVideoExts,
      PIPELINE_VIDEO_EXTS,
    ),
    allowedAudioExtensions: resolveEffectiveExtensions(
      modelAudioExts,
      PIPELINE_AUDIO_EXTS,
    ),
  };
  return imagesOnly ? applyImagesOnlyScope(hybridLimits) : hybridLimits;
}

function buildAcceptFromLimits(limits) {
  const parts = [];
  if (limits.allowsImages) {
    parts.push(
      acceptFromExtensions(limits.allowedImageExtensions, IMAGE_ACCEPT),
    );
  }
  if (limits.allowsVideos) {
    parts.push(
      acceptFromExtensions(limits.allowedVideoExtensions, VIDEO_ACCEPT),
    );
  }
  if (limits.allowsAudios) {
    parts.push(
      acceptFromExtensions(limits.allowedAudioExtensions, AUDIO_ACCEPT),
    );
  }
  return parts.filter(Boolean).join(",");
}

/**
 * Canvas VIDEO_MODE_TABS + en labels:
 *   toolPanel.toolNames.omniReference = "Omni Reference"
 *   aiVideo.tabs.firstAndEndFrame = "First & End Frame"
 * AIVideoPanel initialTab default = 'image-to-video'
 */
export const VIDEO_TOOL_TABS = [
  { id: "video-edit", label: "Omni Reference", labelZh: "全能参考" },
  { id: "image-to-video", label: "First & End Frame", labelZh: "首尾帧" },
  { id: "text-to-video", label: "Text to Video", labelZh: "文生视频" },
];

/**
 * Product default when the catalogue/model supports Omni: video-edit.
 * (Canvas AIVideoPanel code default is image-to-video; homepage / ops prefer Omni.)
 */
export const DEFAULT_VIDEO_TOOL_TAB = "video-edit";

/** Prefer Omni Reference when available on the selected model or catalogue. */
export function preferredVideoToolTab(model, catalogueModels) {
  const options = modeOptionsForModel(model, catalogueModels);
  if (options.some((tab) => tab.id === "video-edit")) return "video-edit";
  return options[0]?.id || "image-to-video";
}

export function modelSupportsVideoToolTab(model, tab) {
  if (!model || !tab) return false;
  const buckets = Array.isArray(model.sourceBuckets) ? model.sourceBuckets : [];
  const cap = model?.capabilities || {};
  if (tab === "video-edit") {
    return buckets.includes("videoEdit") || cap.supportsHybridUploadsRef === true;
  }
  if (tab === "image-to-video") {
    return buckets.includes("imageToVideo");
  }
  if (tab === "text-to-video") {
    return buckets.includes("textToVideo");
  }
  return false;
}

/** Catalogue-level: which modes exist in the merged model set. */
export function availableVideoToolTabs(models) {
  const list = Array.isArray(models) ? models : [];
  return VIDEO_TOOL_TABS.filter((tab) =>
    list.some((model) => modelSupportsVideoToolTab(model, tab.id)),
  );
}

/**
 * Canvas modeOptions: only tabs the *selected* model supports
 * (resolveTabsForModelId). Label for image-to-video follows upload layout.
 */
export function modeOptionsForModel(model, catalogueModels) {
  const catalogueTabs = availableVideoToolTabs(catalogueModels);
  if (!model) return catalogueTabs;
  const supported = catalogueTabs.filter((tab) =>
    modelSupportsVideoToolTab(model, tab.id),
  );
  const tabs = supported.length ? supported : catalogueTabs.slice(0, 1);
  return tabs.map((tab) => {
    if (tab.id !== "image-to-video") return { ...tab };
    const layout = resolveVideoUploadLayout(tab.id, model?.capabilities);
    if (layout === VideoUploadLayout.REFERENCE_IMAGES) {
      return { ...tab, label: "Reference to Video", labelZh: "参考生视频" };
    }
    if (layout === VideoUploadLayout.SINGLE_FRAME) {
      return { ...tab, label: "Image to Video", labelZh: "图生视频" };
    }
    return { ...tab, label: "First & End Frame", labelZh: "首尾帧" };
  });
}

export function resolveVideoMediaPlan(model, { tab } = {}) {
  const resolvedTab =
    tab === "video-edit" || tab === "image-to-video" || tab === "text-to-video"
      ? tab
      : DEFAULT_VIDEO_TOOL_TAB;
  if (resolvedTab === "text-to-video") {
    return {
      layout: VideoUploadLayout.NONE,
      allowsImages: false,
      allowsVideos: false,
      allowsAudios: false,
      maxImages: 0,
      maxVideos: 0,
      maxAudios: 0,
      maxTotal: 0,
      accept: "",
      slots: [],
    };
  }
  const layout = resolveVideoUploadLayout(resolvedTab, model?.capabilities);
  if (layout === VideoUploadLayout.NONE) {
    return {
      layout,
      allowsImages: false,
      allowsVideos: false,
      allowsAudios: false,
      maxImages: 0,
      maxVideos: 0,
      maxAudios: 0,
      maxTotal: 0,
      accept: "",
      slots: [],
    };
  }

  if (layout === VideoUploadLayout.SINGLE_FRAME) {
    const imageLimits = imageLimitsFromSpec(model?.capabilities?.imageSpecLimits);
    return {
      layout,
      allowsImages: true,
      allowsVideos: false,
      allowsAudios: false,
      maxImages: 1,
      maxVideos: 0,
      maxAudios: 0,
      maxTotal: 1,
      ...imageLimits,
      accept: acceptFromExtensions(imageLimits.allowedImageExtensions, IMAGE_ACCEPT),
      slots: [
        {
          kind: "image",
          role: "first",
          label: "First frame",
          labelLines: ["First", "frame"],
        },
      ],
    };
  }

  if (layout === VideoUploadLayout.FIRST_END_FRAMES) {
    const imageLimits = imageLimitsFromSpec(model?.capabilities?.imageSpecLimits);
    return {
      layout,
      allowsImages: true,
      allowsVideos: false,
      allowsAudios: false,
      maxImages: 2,
      maxVideos: 0,
      maxAudios: 0,
      maxTotal: 2,
      ...imageLimits,
      accept: acceptFromExtensions(imageLimits.allowedImageExtensions, IMAGE_ACCEPT),
      slots: [
        {
          kind: "image",
          role: "first",
          label: "First frame",
          labelLines: ["First", "frame"],
        },
        {
          kind: "image",
          role: "end",
          label: "End frame",
          labelLines: ["End", "frame"],
        },
      ],
    };
  }

  const imagesOnly = layout === VideoUploadLayout.REFERENCE_IMAGES;
  const limits = resolveOmniLimits(model, { imagesOnly });
  const slots = [];
  if (limits.allowsImages) slots.push({ kind: "image", role: "reference", label: "Image" });
  if (limits.allowsVideos) slots.push({ kind: "video", role: "reference", label: "Video" });
  if (limits.allowsAudios) slots.push({ kind: "audio", role: "reference", label: "Audio" });

  return {
    layout,
    ...limits,
    accept: buildAcceptFromLimits(limits),
    slots,
  };
}

export function resolveMediaPlan(mode, model, { videoToolTab } = {}) {
  return mode === "video"
    ? resolveVideoMediaPlan(model, { tab: videoToolTab })
    : resolveImageMediaPlan(model);
}

export function classifyFileKind(file) {
  const type = String(file?.type || "").toLowerCase();
  const name = String(file?.name || "").toLowerCase();
  if (type.startsWith("image/") || /\.(png|jpe?g|webp|gif|bmp)$/.test(name)) return "image";
  if (type.startsWith("video/") || /\.(mp4|webm|mov|m4v)$/.test(name)) return "video";
  if (type.startsWith("audio/") || /\.(mp3|wav|m4a|aac|ogg)$/.test(name)) return "audio";
  return null;
}
