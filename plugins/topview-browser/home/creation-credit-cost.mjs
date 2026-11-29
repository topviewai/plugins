/**
 * Credit quote helpers — mirrored from Canvas origin/master
 * packages/widget/src/utils/creditCost.ts (@ 7e6a10a02).
 * Do not invent alternate key priority.
 */

const PRICING_DEFAULT_KEY = "default";
const GIF_OUTPUT_FORMAT = "gif";
const GIF_PER_INPUT_IMAGE_KEY = "gif_per_input_image";
const SVG_OUTPUT_FORMAT = "svg";
const SVG_SURCHARGE_KEY = "svg_surcharge";
/** Canvas seedanceDraft DRAFT_CREDIT_FALLBACK when 480p tier missing */
export const DRAFT_CREDIT_FALLBACK = 12;
/** Canvas seedanceDraft DRAFT_RESOLUTION_LABEL — draft always bills/displays as 480p */
export const DRAFT_RESOLUTION_LABEL = "480p";
/**
 * Resolution-menu sentinel for Draft (Board ResolutionParameter).
 * Must not collide with a real "480p" tier — selecting it only sets draftMode.
 */
export const DRAFT_MODE_RESOLUTION_OPTION = "draft:480p";
/** Canvas SEEDANCE_25_DRAFT_MODEL_ID — backend draft is exact-id only */
export const SEEDANCE_25_DRAFT_MODEL_ID = "seedance-2.5";

export function roundCreditsToTwoDecimals(credits) {
  if (!Number.isFinite(credits)) return 0;
  const rounded = Math.round(credits * 100) / 100;
  return Object.is(rounded, -0) ? 0 : rounded;
}

export function formatGenerationCreditTotal(credits) {
  // Keep up to 2 decimals, drop trailing zeros: 0.30 → 0.3, 1.00 → 1
  return roundCreditsToTwoDecimals(credits).toLocaleString(undefined, {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
}

function readPrice(pricing, key) {
  const value = pricing?.[key];
  return typeof value === "number" && Number.isFinite(value) ? value : undefined;
}

function ceilToCents(value) {
  const cents = Math.round(value * 1e6) / 1e4;
  return Math.ceil(cents) / 100;
}

export function parseResolutionNumber(resolution) {
  if (!resolution) return null;
  const match = String(resolution).match(/(\d+)/);
  if (!match) return null;
  const parsed = Number.parseInt(match[1], 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
}

export function parseDurationSeconds(duration) {
  if (!duration) return 0;
  const trimmed = String(duration).trim();
  if (trimmed === "-1") return 0;
  const match = trimmed.match(/(\d+)/);
  if (!match) return 0;
  const parsed = Number.parseInt(match[1], 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
}

export function isAutoDurationState(duration) {
  const trimmed = String(duration ?? "").trim();
  return trimmed === "-1" || trimmed.toLowerCase() === "auto";
}

export function quoteImageCredits(input) {
  const { pricing, resolution, quality, aspectRatio, quantity } = input;
  if (!pricing) return undefined;
  const outputFormat = input.outputFormat?.trim().toLowerCase();
  const isGif = outputFormat === GIF_OUTPUT_FORMAT;
  const isSvg = outputFormat === SVG_OUTPUT_FORMAT;

  const gifBase =
    isGif && quality ? readPrice(pricing, `${GIF_OUTPUT_FORMAT}_${quality}`) : undefined;
  let unitCost = gifBase;
  if (unitCost === undefined) {
    const candidates = [];
    if (resolution && quality) candidates.push(`${resolution}_${quality}`);
    if (resolution && aspectRatio) candidates.push(`${resolution}_${aspectRatio}`);
    if (resolution) candidates.push(resolution);
    if (aspectRatio) candidates.push(aspectRatio);
    candidates.push(PRICING_DEFAULT_KEY);
    unitCost = candidates.map((key) => readPrice(pricing, key)).find((v) => v !== undefined);
  }
  if (unitCost === undefined) return undefined;

  const perInputImage = isGif ? readPrice(pricing, GIF_PER_INPUT_IMAGE_KEY) : undefined;
  const inputImageCount = Math.max(0, input.inputImageCount ?? 0);
  const addPerInputImage = perInputImage !== undefined && inputImageCount > 0;
  if (addPerInputImage) unitCost += perInputImage * inputImageCount;

  const svgSurcharge = isSvg ? readPrice(pricing, SVG_SURCHARGE_KEY) : undefined;
  if (svgSurcharge !== undefined) unitCost += svgSurcharge;

  if (gifBase !== undefined || addPerInputImage || svgSurcharge !== undefined) {
    unitCost = ceilToCents(unitCost);
  }
  return unitCost * quantity;
}

function collectVideoResolutionCandidates(input) {
  const candidates = new Set();
  const explicit = input.supportsResolution ? parseResolutionNumber(input.resolution) : null;
  if (explicit !== null) candidates.add(String(explicit));
  for (const resolution of input.resolutionOptions ?? []) {
    const n = parseResolutionNumber(resolution);
    if (n !== null) candidates.add(String(n));
  }
  for (const key of Object.keys(input.pricing || {})) {
    const match = key.match(/^(\d+)_/);
    if (match?.[1]) candidates.add(match[1]);
  }
  return [...candidates];
}

function buildVideoPricingKeyCandidates(input) {
  const candidates = [];
  const durationKey = String(Math.max(1, Math.round(input.durationSeconds)));
  const push = (key) => {
    if (!candidates.includes(key)) candidates.push(key);
  };
  const appendSet = (prefix) => {
    const base = prefix ? `${prefix}_` : "";
    for (const priceKey of [durationKey, "per_second"]) {
      if (input.hasNativeAudio && input.hasHybridUploadVideo) {
        push(`${base}${priceKey}_sound_video`);
      }
      if (input.hasHybridUploadVideo) push(`${base}${priceKey}_video`);
      if (input.hasNativeAudio) push(`${base}${priceKey}_sound`);
      push(`${base}${priceKey}`);
    }
  };
  for (const resolution of input.resolutions) appendSet(resolution);
  appendSet();
  push(PRICING_DEFAULT_KEY);
  return candidates;
}

export function calculateVideoCredits(input) {
  const pricing = input.pricing;
  if (!pricing) return 0;
  // Auto duration is postpaid — never estimate credits from the `-1` sentinel.
  if (String(input.duration ?? "").trim() === "-1") return 0;

  const durationSeconds = Math.ceil(parseDurationSeconds(input.duration));
  const hasNativeAudio = Boolean(input.supportsNativeAudio && input.nativeAudio);
  const hasHybridUploadVideo = Boolean(input.hasHybridUploadVideo);
  const resolutions = collectVideoResolutionCandidates({
    pricing,
    resolution: input.resolution,
    resolutionOptions: input.resolutionOptions,
    supportsResolution: input.supportsResolution,
  });
  const keyCandidates = buildVideoPricingKeyCandidates({
    durationSeconds,
    resolutions,
    hasNativeAudio,
    hasHybridUploadVideo,
  });

  for (const key of keyCandidates) {
    const value = pricing[key];
    if (typeof value === "number" && Number.isFinite(value)) {
      const unitCost = key.includes("per_second") ? value * durationSeconds : value;
      return unitCost * input.quantity;
    }
  }
  return 0;
}

/**
 * Canvas isExactSeedance25Model — Draft Mode switch / submit extraInfo.
 * Backend draft is an exact set; flash/pro variants do not get the toggle.
 */
export function isExactSeedance25Model(modelId) {
  return String(modelId || "").trim().toLowerCase() === SEEDANCE_25_DRAFT_MODEL_ID;
}

/** Canvas SEEDANCE25_OMNI_TASK_MODE_KEY / isSeedance25Model (family match) */
export function isSeedance25Model(modelId) {
  const id = String(modelId || "").toLowerCase().replace(/_/g, "-");
  return (
    id === SEEDANCE_25_DRAFT_MODEL_ID ||
    id.includes("seedance-2.5") ||
    id.includes("seedance-2-5") ||
    id.includes("seedance 2.5")
  );
}

/** Canvas isTopviewT1Model */
export function isTopviewT1Model(modelId) {
  if (!modelId) return false;
  const normalized = String(modelId).trim().toLowerCase().replace(/_/g, "-");
  return (
    normalized === "topview-t1" ||
    normalized.startsWith("topview-t1-") ||
    normalized.includes("topview t1")
  );
}

/**
 * Canvas isOmniReferenceTaskModeModel — Seedance 2.5 and Topview T1 share
 * the Omni Reference task-type dropdown (Auto / Video edit / Extend).
 */
export function isOmniReferenceTaskModeModel(modelId) {
  return isSeedance25Model(modelId) || isTopviewT1Model(modelId);
}


/** Valid prepaid/estimate quote only. Never returns 0 as a stand-in for a missing price list. */
export function quoteVideoCredits(input) {
  if (!input?.pricing || typeof input.pricing !== "object") return undefined;
  if (isAutoDurationState(input.duration) && !input.allowAutoEstimate) return undefined;
  const value = calculateVideoCredits({ ...input, quantity: input.quantity ?? 1 });
  if (typeof value !== "number" || !Number.isFinite(value) || value <= 0) return undefined;
  return value;
}
