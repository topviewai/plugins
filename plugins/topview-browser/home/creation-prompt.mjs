/**
 * Homepage Image/Video creation prompt — Canvas-style unified settings.
 * Sends the creation request through the host.
 *
 * Model lists: live plugin catalog only (boardCall catalog, then guest tRPC
 * publicModels). Image uses imageEdit; video merges imageToVideo + videoEdit
 * and keeps textToVideo tagged. Media uploads follow model capabilities.
 */
import { hasMessage, localeReady, t } from "./locale.mjs";
import { localizeHomeError } from "./errors.mjs";
import { toast } from "./toast.mjs";
import {
  getModelLogoUrl,
  groupModelsByProvider,
  isInkOnLightModelLogo,
  isCatalogReady,
  loadCreationModels,
} from "./creation-models.mjs";
import {
  readLastCreationMode,
  readSavedModeSettings,
  snapshotCreationSettings,
  writeCreationSettings,
} from "./creation-settings-store.mjs";
import {
  bindCreationMedia,
  clearCreationMedia,
  getCreationMediaFiles,
  getCreationMediaItems,
  getPrimaryVideoDurationSeconds,
  applyCreationMediaPlan,
  syncCreationMedia,
} from "./creation-media.mjs";
import {
  bindCreationMention,
  closeMentionMenu,
  getCreationPromptText,
  setCreationPromptText,
} from "./creation-mention.mjs";
import {
  DEFAULT_VIDEO_TOOL_TAB,
  VIDEO_TOOL_TABS,
  VideoUploadLayout,
  modeOptionsForModel,
  modelSupportsAutoDuration,
  modelSupportsVideoToolTab,
  pickMaxPositiveDuration,
  pickPreferredRatio,
  pickPreferredResolution,
  preferredVideoToolTab,
  resolveMediaPlan,
  resolveModelRatios,
  resolveModelResolutions,
  resolvePositiveDurations,
} from "./creation-media-plan.mjs";
import {
  DRAFT_CREDIT_FALLBACK,
  DRAFT_RESOLUTION_LABEL,
  DRAFT_MODE_RESOLUTION_OPTION,
  calculateVideoCredits,
  quoteVideoCredits,
  formatGenerationCreditTotal,
  isAutoDurationState,
  isExactSeedance25Model,
  isOmniReferenceTaskModeModel,
  isSeedance25Model,
  quoteImageCredits,
  roundCreditsToTwoDecimals,
} from "./creation-credit-cost.mjs";

/** Canvas omniTaskType.options — Auto / Video edit / Extend */
const SEEDANCE_TASK_OPTIONS = [
  { id: "auto", label: "Auto" },
  { id: "edit", label: "Video edit" },
  { id: "extend", label: "Extend" },
];

/**
 * Canvas hasOmniReferenceVideo (AIVideo/utils/hasOmniReferenceVideo.ts):
 * true when uploaded mention assets include video, or prompt has @VideoN / @vid_N,
 * or (Canvas-only) inputVideos / referenceVideoUrls / sourceVideoUrl — homepage
 * maps the first two via media strip items + prompt tokens.
 */
function hasOmniReferenceVideo(root) {
  if (getCreationMediaItems(root).some((item) => item.kind === "video")) return true;
  const prompt = getCreationPromptText(root);
  return /@(?:Video\d+|vid_\d+)\b/i.test(prompt);
}

/**
 * Canvas showSeedanceTaskTypeSelector =
 *   isOmniTaskModeModel && hasOmniReferenceVideo
 * isOmniTaskModeModel =
 *   activeTab === 'video-edit'
 *   && uploadLayout === OMNI_REFERENCE
 *   && isOmniReferenceTaskModeModel(model)
 */
function showOmniTaskTypeSelector(root) {
  const s = state(root);
  if (s.mode !== "video" || s.videoToolTab !== "video-edit") return false;
  const model = currentModel(root);
  const plan = resolveMediaPlan("video", model, { videoToolTab: s.videoToolTab });
  if (plan?.layout !== VideoUploadLayout.OMNI_REFERENCE) return false;
  if (
    !isOmniReferenceTaskModeModel(s.modelId) &&
    !isOmniReferenceTaskModeModel(model?.id) &&
    !isOmniReferenceTaskModeModel(model?.label)
  ) {
    return false;
  }
  return hasOmniReferenceVideo(root);
}

/**
 * Canvas durationLocked =
 *   showSeedanceTaskTypeSelector && omniReferenceTaskType === 'edit'
 * Only then Custom/Auto is disabled and duration is forced to Auto.
 */
function isDurationLockedToAuto(root) {
  return showOmniTaskTypeSelector(root) && state(root).seedanceTaskType === "edit";
}

/**
 * Canvas draftModeAvailable =
 *   isExactSeedance25Model(model) && !extend intent
 * Do not gate on parameters.draftMode — flattenProviders drops raw parameters,
 * and Canvas shows Draft from the exact model id alone.
 *
 * Extend only blocks Draft when the Omni task selector is actually visible
 * (otherwise a persisted "extend" would hide Draft with no way to clear it).
 */
function draftModeAvailable(root) {
  const s = state(root);
  if (s.mode !== "video") return false;
  const model = currentModel(root);
  if (
    !isExactSeedance25Model(s.modelId) &&
    !isExactSeedance25Model(model?.id)
  ) {
    return false;
  }
  if (showOmniTaskTypeSelector(root) && s.seedanceTaskType === "extend") {
    return false;
  }
  return true;
}

function draftModeOn(root) {
  return draftModeAvailable(root) && state(root).draftMode === true;
}

/** When draft becomes unavailable and remembered res was only the draft lock. */
function resolutionAfterLeavingDraft(resolution) {
  const value = String(resolution || "").trim().toLowerCase();
  if (value === "480" || value === DRAFT_RESOLUTION_LABEL) return "720p";
  return resolution || "720p";
}

function draftResolutionLabel() {
  return copy("creation.draftModeResolution", `480p (Draft Mode)`);
}

/**
 * Canvas formatVideoResolutionLabel — display only.
 * Backend value stays `2160p`; UI shows `4K` (and `8K` for 4320).
 */
function formatVideoResolutionLabel(resolution) {
  const height = Number.parseInt(String(resolution || ""), 10);
  if (Number.isNaN(height)) return String(resolution || "");
  if (height === 2160) return "4K";
  if (height === 4320) return "8K";
  return String(resolution);
}

function resolutionDisplayLabel(root) {
  return draftModeOn(root)
    ? copy("creation.draftModeChip", "480p (Draft)")
    : formatVideoResolutionLabel(state(root).resolution);
}

/** Board ResolutionParameter: Draft sits at the top of the resolution menu. */
function resolutionMenuValues(root, resolutions) {
  const labeled = resolutions.map((value) => {
    if (typeof value === "string") {
      return { id: value, label: formatVideoResolutionLabel(value) };
    }
    const id = String(value.id ?? value.value ?? "");
    return {
      id,
      label: formatVideoResolutionLabel(value.label ?? id),
      logoS3Path: value.logoS3Path || value.logo || "",
    };
  });
  if (!draftModeAvailable(root)) return labeled;
  return [
    {
      id: DRAFT_MODE_RESOLUTION_OPTION,
      label: draftResolutionLabel(),
      title: copy(
        "creation.draftModeTooltip",
        "Generate a quick 480p draft at the 480p price first. If you like it, upgrade it to a 1080p or 4K final video within 7 days — the final video reuses the draft's prompt, references, duration, aspect ratio and audio.",
      ),
    },
    ...labeled,
  ];
}

/** Keep Draft switch ↔ resolution option in sync. */
function setDraftModeEnabled(root, enabled) {
  const s = state(root);
  if (enabled && draftModeAvailable(root)) {
    s.draftMode = true;
  } else {
    s.draftMode = false;
  }
  applyParamFields(root);
  syncSelectLabels(root);
  updateSummary(root);
}

function copy(key, fallback) {
  if (typeof key === "string" && hasMessage(key)) return t(key);
  if (typeof key === "string" && key.startsWith("creation.")) {
    const alt = "composer.creation." + key.slice("creation.".length);
    if (hasMessage(alt)) return t(alt);
  }
  if (typeof key === "string" && key.startsWith("composer.creation.")) {
    const alt = "creation." + key.slice("composer.creation.".length);
    if (hasMessage(alt)) return t(alt);
  }
  return fallback;
}

const SUBMIT_ICON_SVG =
  '<svg class="creation-submit-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12 12 5l7 7M12 19V7"/></svg>';

const $ = (sel, root = document) => root.querySelector(sel);

function normalizeOptions(values) {
  return values.map((value) => {
    if (typeof value === "string") return { id: value, label: value };
    return {
      id: String(value.id ?? value.value ?? ""),
      label: String(value.label ?? value.name ?? value.id ?? ""),
      logoS3Path: value.logoS3Path || value.logo || "",
      title: value.title ? String(value.title) : "",
    };
  });
}

function parseRatio(id) {
  const match = String(id).match(/^(\d+)\s*:\s*(\d+)$/);
  if (!match) return null;
  return { w: Number(match[1]), h: Number(match[2]) };
}

function isTextOnlyRatio(ratioId) {
  const key = String(ratioId || "").trim().toLowerCase();
  return key === "auto" || key === "adaptive";
}

function ratioDisplayLabel(ratioId) {
  const key = String(ratioId || "").trim().toLowerCase();
  if (key === "auto") return copy("creation.ratioAuto", "Auto");
  if (key === "adaptive") return copy("creation.ratioAdaptive", "Adaptive");
  return String(ratioId || "");
}

function localizeVideoToolTab(tab) {
  if (!tab) return copy("creation.mode", "Mode");
  const en = tab.label || tab.id;
  if (tab.id === "video-edit") return copy("creation.modeOmni", en);
  if (en === "Reference to Video") return copy("creation.modeReferenceToVideo", en);
  if (en === "Image to Video") return copy("creation.modeImageToVideo", en);
  if (tab.id === "image-to-video") return copy("creation.modeFirstEnd", en);
  return en;
}

function localizeSeedanceTask(opt) {
  if (!opt) return copy("creation.omniTaskEdit", "Video edit");
  if (opt.id === "auto") return copy("creation.omniTaskAuto", opt.label || "Auto");
  if (opt.id === "edit") return copy("creation.omniTaskEdit", opt.label || "Video edit");
  if (opt.id === "extend") return copy("creation.omniTaskExtend", opt.label || "Extend");
  return opt.label || opt.id;
}

function ratioGlyph(ratioId) {
  // Canvas RatioIcon draws a rect for numeric ratios; Auto/Adaptive stay text-only.
  if (isTextOnlyRatio(ratioId)) return null;
  const el = document.createElement("span");
  el.className = "creation-ratio-glyph";
  el.setAttribute("aria-hidden", "true");
  const parsed = parseRatio(ratioId);
  if (!parsed) return null;
  const max = 12;
  const scale = max / Math.max(parsed.w, parsed.h);
  el.style.width = `${Math.max(5, Math.round(parsed.w * scale))}px`;
  el.style.height = `${Math.max(5, Math.round(parsed.h * scale))}px`;
  el.dataset.ratio = `${parsed.w}:${parsed.h}`;
  return el;
}

function ensureSubmitIcon(btn) {
  if (!btn.querySelector(".creation-submit-icon")) {
    btn.innerHTML = SUBMIT_ICON_SVG;
  }
}

function mediaPending(root) {
  return getCreationMediaItems(root).some(
    (item) => item?.pending || item?.status === "uploading",
  );
}

function isMediaBlocked(root) {
  const media = state(root).media;
  const plan = media?.plan;
  if (!plan || !Array.isArray(media?.items)) return false;
  return media.items.length > plan.maxTotal;
}

function hasValidModel(root) {
  return isCatalogReady() && Boolean(currentModel(root));
}

function syncSubmitEnabled(root) {
  const btn = $("#creation-submit", root);
  if (!btn) return;
  ensureSubmitIcon(btn);
  const busy = btn.getAttribute("aria-busy") === "true";
  const empty = !getCreationPromptText(root).trim();
  const noModel = !hasValidModel(root);
  const pending = mediaPending(root);
  const blocked = isMediaBlocked(root);
  const ready = !empty && !busy && !noModel && !pending && !blocked;
  btn.disabled = !ready;
  btn.classList.toggle("is-ready", ready);
  if (busy) {
    const label = copy("creation.sending", "Sending…");
    btn.setAttribute("aria-label", label);
    btn.title = label;

  } else {
    btn.setAttribute("aria-label", copy("creation.send", "Send"));
    btn.title = copy("creation.sendHint", "Send (⌘/Ctrl+Enter)");
  }
  updateCreditCost(root);
}

/** Canvas imageEditConfig.numberOfImages / video generationCount */
const QUANTITY_MIN = 1;
const QUANTITY_MAX = 4;
const QUANTITY_DEFAULT = 1;

function clampQuantity(value) {
  const n = Math.round(Number(value));
  if (!Number.isFinite(n)) return QUANTITY_DEFAULT;
  return Math.min(QUANTITY_MAX, Math.max(QUANTITY_MIN, n));
}

function state(root) {
  if (!root._creationState) {
    root._creationState = {
      mode: "image",
      models: [],
      allModels: [],
      modelId: "",
      modelLabel: "",
      videoToolTab: DEFAULT_VIDEO_TOOL_TAB,
      ratio: "16:9",
      resolution: "2K",
      duration: "5s",
      draftMode: false,
      seedanceTaskType: "edit",
      quantity: QUANTITY_DEFAULT,
      // In-session Image/Video prompt + media buckets (not localStorage — File blobs).
      modeSession: { image: null, video: null },
    };
  }
  if (!root._creationState.modeSession) {
    root._creationState.modeSession = { image: null, video: null };
  }
  if (
    root._creationState.quantity === undefined ||
    root._creationState.quantity === null
  ) {
    root._creationState.quantity = QUANTITY_DEFAULT;
  }
  return root._creationState;
}

/**
 * Stash the leaving mode's prompt + media strip so Image/Video stay independent.
 * Keeps File / blob references in memory; does not revoke.
 */
function stashModeSession(root) {
  const s = state(root);
  const bucket = s.mode === "video" ? "video" : "image";
  const media = s.media || { items: [], tokenSeq: { image: 0, video: 0, audio: 0 } };
  s.modeSession[bucket] = {
    prompt: getCreationPromptText(root),
    items: [...(media.items || [])],
    tokenSeq: { ...(media.tokenSeq || { image: 0, video: 0, audio: 0 }) },
  };
  // Detach without revoking — the other mode owns these objects now.
  media.items = [];
}

function restoreModeSession(root) {
  const s = state(root);
  const bucket = s.mode === "video" ? "video" : "image";
  const saved = s.modeSession?.[bucket];
  const media = s.media || (s.media = { items: [], plan: null, tokenSeq: { image: 0, video: 0, audio: 0 } });
  const livePrompt = getCreationPromptText(root);
  if (saved) {
    media.items = [...(saved.items || [])];
    media.tokenSeq = { ...(saved.tokenSeq || { image: 0, video: 0, audio: 0 }) };
    // Keep a live draft shared across Image/Video; only fill an empty editor.
    if (!livePrompt && saved.prompt) setCreationPromptText(root, saved.prompt);
  } else {
    media.items = [];
    media.tokenSeq = { image: 0, video: 0, audio: 0 };
  }
  root.dispatchEvent(new CustomEvent("creation-prompt-change", { bubbles: true }));
}

function clearCurrentModeSession(root) {
  const s = state(root);
  const bucket = s.mode === "video" ? "video" : "image";
  if (s.modeSession) s.modeSession[bucket] = null;
}

function currentModel(root) {
  const s = state(root);
  return s.allModels.find((item) => item.id === s.modelId) || null;
}

function layoutSettingsFields(root) {
  const s = state(root);
  const pair = $("#creation-model-pair-row", root);
  const resolutionField = $("#creation-resolution-pair-field", root);
  const modeField = $("#creation-video-tool-field", root);
  const videoResRow = $("#creation-video-resolution-row", root);
  const resolutionSlot = $("#creation-resolution-slot", root);
  if (!pair || !resolutionField) return;

  if (s.mode === "video") {
    if (modeField) modeField.hidden = false;
    if (videoResRow) videoResRow.hidden = false;
    if (resolutionSlot && resolutionField.parentElement !== resolutionSlot) {
      resolutionSlot.replaceChildren(resolutionField);
    }
  } else {
    if (modeField) modeField.hidden = true;
    if (videoResRow) videoResRow.hidden = true;
    // Image: Model + Resolution side by side
    if (resolutionField.parentElement !== pair) {
      pair.append(resolutionField);
    }
  }
}

/**
 * Canvas GenerateButton credit display (left of submit for icon button).
 * Prepaid fixed quote when priced; Auto duration hides; Seedance 2.5 video edit
 * shows estimate from primary video duration.
 */
function updateCreditCost(root) {
  const host = $("#creation-credit-cost", root);
  const valueEl = $("#creation-credit-value", root);
  const approxEl = $("#creation-credit-approx", root);
  const hintEl = $("#creation-credit-hint", root);
  if (!host || !valueEl) return;

  const s = state(root);
  const model = currentModel(root);
  if (!model) {
    host.hidden = true;
    valueEl.textContent = "";
    if (approxEl) approxEl.hidden = true;
    if (hintEl) hintEl.hidden = true;
    const tipElEarly = $("#creation-credit-tooltip", root);
    if (tipElEarly) tipElEarly.textContent = "";
    return;
  }
  const pricing = model?.pricing;
  let credits;
  let hide = false;
  let hint = "";
  let estimated = false;
  const estimateInfoLabel = copy(
    "creation.creditEstimateInfo",
    "About estimated credits",
  );

  if (s.mode === "image") {
    credits = quoteImageCredits({
      pricing,
      resolution: s.resolution,
      aspectRatio: s.ratio,
      quantity: billedQuantity(root),
      inputImageCount: getCreationMediaItems(root).filter((item) => item.kind === "image")
        .length,
    });
    if (credits === undefined) hide = true;
  } else {
    const draftOn = draftModeOn(root);
    const qty = billedQuantity(root);
    // Canvas: edit billing estimate only when task-type selector is visible + edit
    const showSeedanceTask = showOmniTaskTypeSelector(root);
    const primarySec = getPrimaryVideoDurationSeconds(root);
    const hasPrimaryVideoBillingEstimate =
      showSeedanceTask &&
      s.seedanceTaskType === "edit" &&
      typeof primarySec === "number" &&
      primarySec > 0;

    let durationForQuote = s.duration;
    if (
      isAutoDurationState(s.duration) &&
      hasPrimaryVideoBillingEstimate
    ) {
      durationForQuote = `${Math.ceil(primarySec)}s`;
      estimated = true;
      // Canvas Seedance video-edit post-billing estimate copy — do not invent.
      hint = copy(
        "creation.durationEstimatedHint",
        "Estimated from the primary video duration. Final credits are based on the generated result.",
      );
    }

    if (isAutoDurationState(durationForQuote) && !hasPrimaryVideoBillingEstimate) {
      hide = true;
      hint = copy(
        "creation.durationAutoHint",
        "Credits are charged based on the actual video duration.",
      );
    } else {
      const hasHybridUploadVideo = Boolean(
        model?.capabilities?.supportsHybridUploadsRef &&
          getCreationMediaItems(root).some((item) => item.kind === "video"),
      );
      let raw = quoteVideoCredits({
        tab: s.videoToolTab,
        modelId: s.modelId,
        pricing,
        resolution: draftOn ? DRAFT_RESOLUTION_LABEL : s.resolution,
        duration: durationForQuote,
        resolutionOptions: resolveModelResolutions("video", model),
        nativeAudio: false,
        supportsNativeAudio: model?.capabilities?.supportsNativeAudio,
        supportsResolution: true,
        hasHybridUploadVideo,
        quantity: qty,
        allowAutoEstimate: hasPrimaryVideoBillingEstimate,
      });
      // Do not invent DRAFT_CREDIT_FALLBACK when the live price list has no 480p quote.
      if (draftOn && (raw === undefined || raw <= 0)) {
        hide = true;
        credits = undefined;
      } else if (raw === undefined || raw <= 0) {
        hide = true;
        credits = undefined;
      } else {
        credits = roundCreditsToTwoDecimals(raw);
      }
      if (!pricing) hide = true;
      if (pricing && (credits === undefined || credits <= 0) && !estimated) hide = true;
    }
  }

  const tipEl = $("#creation-credit-tooltip", root);
  // Never use native title on the credit row / info control.
  host.removeAttribute("title");


  const draftDisclaimer = copy(
    "creation.draftNoCharge",
    "This is a Canvas generation estimate. Adding the prompt to the Agent draft does not generate or charge credits.",
  );

  if (hide || credits === undefined) {
    host.hidden = true;
    valueEl.textContent = "";
    if (approxEl) approxEl.hidden = true;
    if (hintEl) {
      hintEl.hidden = true;
      hintEl.removeAttribute("title");
      hintEl.setAttribute("aria-label", estimateInfoLabel);
    }
    if (tipEl) tipEl.textContent = "";
    return;
  }

  host.hidden = false;
  valueEl.textContent = formatGenerationCreditTotal(credits);
  host.dataset.billing = estimated ? "estimate" : "prepaid";
  // Prepaid / fixed quote: number only. Estimate / post-billing: ≈ + info.
  if (approxEl) approxEl.hidden = !estimated;
  if (hintEl) {
    hintEl.removeAttribute("title");
    hintEl.setAttribute("aria-label", estimateInfoLabel);
    const tooltipParts = [];
    if (estimated) {
      tooltipParts.push(
        hint ||
          copy(
            "creation.durationEstimatedHint",
            "Estimated from the primary video duration. Final credits are based on the generated result.",
          ),
      );
    }
    tooltipParts.push(draftDisclaimer);
    hintEl.hidden = false;
    if (tipEl) tipEl.textContent = tooltipParts.filter(Boolean).join(" ");
    hintEl.setAttribute("aria-label", draftDisclaimer);

  }
}

function videoToolLabel(tabId, model, catalogue) {
  const options = modeOptionsForModel(model, catalogue);
  const tab =
    options.find((item) => item.id === tabId) ||
    VIDEO_TOOL_TABS.find((item) => item.id === tabId);
  return localizeVideoToolTab(tab || { id: tabId, label: tabId });
}

function preferredResolutionForMode(mode) {
  return mode === "video" ? "1080p" : "2K";
}

function persistCreationSettings(root) {
  const s = state(root);
  if (!s.allModels?.length) return;
  writeCreationSettings(s.mode, snapshotCreationSettings(s));
}

/**
 * Apply saved Image/Video prefs when still valid for the loaded catalogue.
 * Returns true if a saved bucket was found (even if some fields were clamped).
 */
function restoreCreationSettings(root) {
  const s = state(root);
  const saved = readSavedModeSettings(s.mode);
  if (!saved) return false;

  if (saved.modelId && s.allModels.some((item) => item.id === saved.modelId)) {
    s.modelId = saved.modelId;
    s.modelLabel =
      s.allModels.find((item) => item.id === saved.modelId)?.label ||
      saved.modelId;
  }

  if (s.mode === "video") {
    if (saved.videoToolTab) s.videoToolTab = saved.videoToolTab;
    if (saved.duration) s.duration = saved.duration;
    if (typeof saved.draftMode === "boolean") s.draftMode = saved.draftMode;
    if (saved.seedanceTaskType) s.seedanceTaskType = saved.seedanceTaskType;
  }

  if (saved.ratio) s.ratio = saved.ratio;
  if (saved.resolution) s.resolution = saved.resolution;
  if (saved.quantity != null) s.quantity = clampQuantity(saved.quantity);
  return true;
}

function applyInitialParamDefaults(root, { force = false } = {}) {
  const s = state(root);
  const model = currentModel(root);
  const ratios = resolveModelRatios(s.mode, model);
  const resolutions = resolveModelResolutions(s.mode, model);
  const preferredRes = preferredResolutionForMode(s.mode);

  if (force || !ratios.includes(s.ratio)) {
    s.ratio = pickPreferredRatio(ratios, "16:9");
  }
  if (force || !resolutions.includes(s.resolution)) {
    s.resolution = pickPreferredResolution(resolutions, preferredRes);
  }
  if (s.mode === "video") {
    const positive = resolvePositiveDurations(model);
    if (force || (!isAutoDurationState(s.duration) && !positive.includes(s.duration))) {
      s.duration = pickMaxPositiveDuration(positive);
    }
  }
  if (force || s.quantity == null) {
    s.quantity = QUANTITY_DEFAULT;
  } else {
    s.quantity = clampQuantity(s.quantity);
  }
}

/**
 * Canvas AIVideo dock keeps one merged model catalogue (`allProviders`) and
 * only uses VIDEO_MODE_TABS to drive upload layout / mode chips — it does NOT
 * shrink the model dropdown when Omni vs First&End is selected.
 */
function ensureModelFitsVideoToolTab(root) {
  const s = state(root);
  if (s.mode !== "video") return;
  const current = s.allModels.find((item) => item.id === s.modelId);
  if (current && modelSupportsVideoToolTab(current, s.videoToolTab)) return;
  const fit =
    s.allModels.find((item) => modelSupportsVideoToolTab(item, s.videoToolTab)) ||
    s.allModels[0] ||
    null;
  s.modelId = fit?.id || "";
  s.modelLabel = fit?.label || fit?.id || "";
}

function renderVideoToolTabs(root) {
  const field = $("#creation-video-tool-field", root);
  const menu = $("#creation-video-tool-menu", root);
  const btn = $("#creation-video-tool", root);
  if (!field || !menu || !btn) return;
  const s = state(root);
  if (s.mode !== "video") {
    field.hidden = true;
    menu.replaceChildren();
    return;
  }
  // Canvas ParamDropdown modeOptions: only modes the *selected* model supports.
  const current = currentModel(root);
  const options = modeOptionsForModel(current, s.allModels);
  if (!options.some((tab) => tab.id === s.videoToolTab)) {
    s.videoToolTab = preferredVideoToolTab(current, s.allModels);
  }
  field.hidden = options.length === 0;
  fillSelectMenu(
    menu,
    options.map((tab) => ({ id: tab.id, label: localizeVideoToolTab(tab) })),
    s.videoToolTab,
  );
  const label = $(".creation-settings-select-label", btn);
  const selected = options.find((tab) => tab.id === s.videoToolTab);
  if (label) label.textContent = localizeVideoToolTab(selected);
  btn.dataset.value = s.videoToolTab;
}

function applyModelList(root) {
  const s = state(root);
  // Always the full merged catalogue (imageEdit / imageToVideo+videoEdit).
  const models = s.allModels;
  s.models = models;
  const prevModelId = s.modelId;
  const prevModelLabel = s.modelLabel;
  const prevTab = s.videoToolTab;
  ensureModelFitsVideoToolTab(root);
  let preferred =
    models.find((item) => item.id === s.modelId) || models[0] || null;
  let nextTab = s.videoToolTab;
  // After model pick, Canvas modeOptions re-filter to this model's tabs.
  if (s.mode === "video" && preferred) {
    const tabs = modeOptionsForModel(preferred, s.allModels);
    if (!tabs.some((tab) => tab.id === nextTab)) {
      nextTab = preferredVideoToolTab(preferred, s.allModels);
    }
  }
  s.modelId = preferred?.id || "";
  s.modelLabel = preferred?.label || preferred?.id || "";
  s.videoToolTab = nextTab;
  const native = root.querySelector("#creation-model");
  if (native && native.tagName === "SELECT") {
    native.replaceChildren(...(models || []).map((item) => new Option(item.label || item.id, item.id)));
    native.value = s.modelId;
    native.disabled = !(models && models.length);
  }
  if (!applyCreationMediaPlan(root, preferred, { videoToolTab: nextTab })) {
    // Keep previous model/tab when catalogue retarget would drop media.
    s.modelId = prevModelId;
    s.modelLabel = prevModelLabel;
    s.videoToolTab = prevTab;
    preferred = models.find((item) => item.id === s.modelId) || preferred;
    applyCreationMediaPlan(root, preferred, { videoToolTab: s.videoToolTab });
  }
  fillModelProviderMenu($("#creation-model-menu", root), models, s.modelId);
  renderVideoToolTabs(root);
  syncSelectLabels(root);
  updateSummary(root);
  return preferred;
}

function closeNestedMenus(root) {
  root.querySelectorAll(".creation-settings-menu").forEach((menu) => {
    menu.hidden = true;
  });
  root.querySelectorAll(".creation-settings-select").forEach((btn) => {
    btn.setAttribute("aria-expanded", "false");
  });
  closeOmniTaskMenu(root);
}

function closeSettingsPanel(root, { restoreFocus = false } = {}) {
  const panel = $("#creation-settings-panel", root);
  const trigger = $("#creation-settings-trigger", root);
  if (!panel || !trigger) return;
  const wasOpen = !panel.hidden;
  closeNestedMenus(root);
  panel.hidden = true;
  trigger.setAttribute("aria-expanded", "false");
  if (restoreFocus && wasOpen) trigger.focus();
}

/** Origin of a position:fixed containing block, if a transformed ancestor creates one. */
function fixedPositionOrigin(element) {
  let node = element.parentElement;
  while (node && node !== document.documentElement) {
    const style = getComputedStyle(node);
    const transformed = style.transform !== "none";
    const filtered = style.filter !== "none";
    const perspectived = style.perspective !== "none";
    const contained = /(?:layout|paint|strict|content)/.test(style.contain);
    const willChange = /(?:transform|filter|perspective|contain)/.test(style.willChange);
    const backdrop = style.backdropFilter !== "none" && style.backdropFilter !== "";
    if (transformed || filtered || perspectived || contained || willChange || backdrop) {
      const box = node.getBoundingClientRect();
      return { x: box.left, y: box.top };
    }
    node = node.parentElement;
  }
  return { x: 0, y: 0 };
}

function layoutSettingsPanel(root) {
  const panel = $("#creation-settings-panel", root);
  const trigger = $("#creation-settings-trigger", root);
  if (!panel || !trigger || panel.hidden) return;
  const gap = 8;
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const margin = vw <= 520 ? 12 : 16;
  const rect = trigger.getBoundingClientRect();
  const origin = fixedPositionOrigin(panel);
  // Keep the agreed stylesheet cap (100dvh - 32px). If the slot under the
  // trigger is tight, shift the panel rather than shrinking that cap.
  panel.style.maxHeight = "";
  const cssMax = Math.max(0, vh - 32);
  const maxBox = Math.max(0, vh - margin * 2);
  const panelWidth = panel.offsetWidth || Math.min(460, vw - margin * 2);
  const panelHeight = Math.min(panel.offsetHeight || 0, cssMax, maxBox);
  const left = Math.min(
    Math.max(margin, rect.left),
    Math.max(margin, vw - panelWidth - margin),
  );
  const preferredBelow = rect.bottom + gap;
  const preferredAbove = rect.top - gap - panelHeight;
  const fitsBelow = preferredBelow + panelHeight <= vh - margin + 0.5;
  const fitsAbove = preferredAbove >= margin - 0.5;
  let top;
  if (fitsBelow) {
    top = preferredBelow;
    panel.style.transformOrigin = "top left";
  } else if (fitsAbove) {
    top = preferredAbove;
    panel.style.transformOrigin = "bottom left";
  } else {
    top = Math.min(preferredBelow, vh - margin - panelHeight);
    top = Math.max(margin, top);
    panel.style.transformOrigin = "top left";
  }
  panel.style.top = `${Math.round(top - origin.y)}px`;
  panel.style.bottom = "auto";
  panel.style.left = `${Math.round(left - origin.x)}px`;
  panel.style.right = "auto";
}

function openSettingsPanel(root) {
  const panel = $("#creation-settings-panel", root);
  const trigger = $("#creation-settings-trigger", root);
  if (!panel || !trigger || trigger.hidden || trigger.disabled) return;
  panel.hidden = false;
  trigger.setAttribute("aria-expanded", "true");
  layoutSettingsPanel(root);
  requestAnimationFrame(() => layoutSettingsPanel(root));
}

function toggleSettingsPanel(root) {
  const panel = $("#creation-settings-panel", root);
  if (!panel) return;
  if (panel.hidden) openSettingsPanel(root);
  else closeSettingsPanel(root, { restoreFocus: true });
}

function appendLogoImg(parent, logoPath, className = "creation-settings-option-logo") {
  const url = getModelLogoUrl(logoPath);
  if (!url) return;
  const img = document.createElement("img");
  img.className = className;
  if (isInkOnLightModelLogo(logoPath)) {
    img.classList.add("creation-settings-logo--ink");
  }
  img.src = url;
  img.alt = "";
  img.width = 16;
  img.height = 16;
  img.decoding = "async";
  img.draggable = false;
  img.addEventListener("error", () => {
    img.hidden = true;
  });
  parent.append(img);
}

/** Canvas ModelSelector: render API `badges` only (HOT / NEW / …). */
function appendModelBadges(parent, badges) {
  if (!Array.isArray(badges) || !badges.length) return;
  const host = document.createElement("span");
  host.className = "creation-model-badges";
  host.setAttribute("aria-hidden", "true");
  for (const badge of badges) {
    const text = String(badge || "").trim();
    if (!text) continue;
    const upper = text.toUpperCase();
    const el = document.createElement("span");
    el.className = "creation-model-badge";
    if (upper === "HOT") el.classList.add("creation-model-badge--hot");
    else if (upper === "NEW") el.classList.add("creation-model-badge--new");
    else el.classList.add("creation-model-badge--other");
    el.textContent = text;
    host.append(el);
  }
  if (host.childNodes.length) parent.append(host);
}

function createModelOptionButton(item, selectedId) {
  const option = document.createElement("button");
  option.type = "button";
  option.className = "creation-settings-option";
  option.setAttribute("role", "option");
  option.dataset.value = item.id;
  option.setAttribute("aria-selected", String(item.id === selectedId));
  option.tabIndex = -1;
  appendLogoImg(option, item.logoS3Path || item.logo || "");
  const label = document.createElement("span");
  label.className = "creation-settings-option-label";
  label.textContent = item.label || item.id;
  option.append(label);
  appendModelBadges(option, item.badges);
  return option;
}

/**
 * Canvas VideoModelSelector accordion:
 * - Group by providerId / providerName from config
 * - models.length === 1 → top-level option (no fold)
 * - else provider row + chevron; one expanded group at a time
 */
function setExpandedModelProvider(menu, providerId) {
  if (!menu) return;
  menu.querySelectorAll(".creation-model-provider-group").forEach((group) => {
    const trigger = $(".creation-model-provider-group__trigger", group);
    const modelsEl = $(".creation-model-provider-group__models", group);
    const id = trigger?.dataset.providerId || "";
    const expanded = Boolean(providerId && id === providerId);
    trigger?.setAttribute("aria-expanded", String(expanded));
    if (modelsEl) modelsEl.hidden = !expanded;
    trigger
      ?.querySelector(".creation-param-chevron")
      ?.classList.toggle("is-expanded", expanded);
  });
}

function fillModelProviderMenu(menu, models, selectedId) {
  if (!menu) return null;
  const list = Array.isArray(models) ? models : [];
  const chosen =
    list.find((item) => item.id === selectedId) || list[0] || null;
  const chosenId = chosen?.id || "";
  const providers = groupModelsByProvider(list);
  const nodes = [];
  let expandId = null;

  for (const provider of providers) {
    const providerModels = provider.models || [];
    if (!providerModels.length) continue;

    // Canvas: single-model provider renders as a top-level option (no accordion).
    if (providerModels.length === 1) {
      nodes.push(createModelOptionButton(providerModels[0], chosenId));
      continue;
    }

    const groupId = `creation-model-provider-${provider.providerId}`;
    const group = document.createElement("div");
    group.className = "creation-model-provider-group";

    const trigger = document.createElement("button");
    trigger.type = "button";
    trigger.className = "creation-model-provider-group__trigger";
    trigger.dataset.providerId = provider.providerId;
    trigger.setAttribute("aria-expanded", "false");
    trigger.setAttribute("aria-controls", groupId);

    const identity = document.createElement("span");
    identity.className = "creation-model-provider-group__identity";
    appendLogoImg(
      identity,
      provider.logoS3Path || "",
      "creation-settings-option-logo creation-model-provider-group__logo",
    );
    const name = document.createElement("span");
    name.className = "creation-model-provider-group__name";
    name.textContent = provider.providerName || provider.providerId;
    identity.append(name);
    trigger.append(identity);

    const chevron = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    chevron.setAttribute("class", "creation-param-chevron");
    chevron.setAttribute("width", "11");
    chevron.setAttribute("height", "11");
    chevron.setAttribute("viewBox", "0 0 24 24");
    chevron.setAttribute("fill", "none");
    chevron.setAttribute("stroke", "currentColor");
    chevron.setAttribute("stroke-width", "2.2");
    chevron.setAttribute("aria-hidden", "true");
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", "m6 9 6 6 6-6");
    chevron.append(path);
    trigger.append(chevron);

    const modelsEl = document.createElement("div");
    modelsEl.className = "creation-model-provider-group__models";
    modelsEl.id = groupId;
    modelsEl.hidden = true;
    for (const model of providerModels) {
      modelsEl.append(createModelOptionButton(model, chosenId));
    }

    if (providerModels.some((model) => model.id === chosenId)) {
      expandId = provider.providerId;
    }

    group.append(trigger, modelsEl);
    nodes.push(group);
  }

  menu.replaceChildren(...nodes);
  if (expandId) setExpandedModelProvider(menu, expandId);
  return chosen;
}

function fillSelectMenu(menu, values, selectedId) {
  const options = normalizeOptions(values);
  const chosen = options.find((item) => item.id === selectedId) || options[0];
  menu.replaceChildren(
    ...options.map((item) => {
      const option = document.createElement("button");
      option.type = "button";
      option.className = "creation-settings-option";
      option.setAttribute("role", "option");
      option.dataset.value = item.id;
      option.setAttribute("aria-selected", String(item.id === chosen?.id));
      option.tabIndex = -1;
      if (item.title) option.title = item.title;
      const logoPath = item.logoS3Path || item.logo || "";
      appendLogoImg(option, logoPath);
      const label = document.createElement("span");
      label.className = "creation-settings-option-label";
      label.textContent = item.label;
      option.append(label);
      return option;
    }),
  );
  return chosen;
}

function ensureSquareLogoImg(className, onErrorHide) {
  const logo = document.createElement("img");
  logo.className = className;
  logo.alt = "";
  logo.width = 16;
  logo.height = 16;
  logo.decoding = "async";
  logo.draggable = false;
  if (onErrorHide) {
    logo.addEventListener("error", () => {
      logo.hidden = true;
    });
  }
  return logo;
}

function applyLogoSrc(logo, path, url) {
  logo.classList.toggle(
    "creation-settings-logo--ink",
    isInkOnLightModelLogo(path),
  );
  logo.hidden = false;
  if (logo.src !== url) logo.src = url;
}

/** Panel model select + closed-trigger summary — same square crop as Canvas ModelLogo. */
function syncModelTriggerLogo(root) {
  const model = currentModel(root);
  const path = model?.logoS3Path || "";
  const url = getModelLogoUrl(path);

  const modelBtn = $("#creation-model-trigger", root);
  if (modelBtn) {
    let logo = $(".creation-settings-select-logo", modelBtn);
    if (!url) {
      logo?.remove();
    } else {
      if (!logo) {
        logo = ensureSquareLogoImg("creation-settings-select-logo", true);
        modelBtn.prepend(logo);
      }
      applyLogoSrc(logo, path, url);
    }
  }

  const trigger = $("#creation-settings-trigger", root);
  const summary = $("#creation-settings-summary", root);
  if (!trigger || !summary) return;
  let summaryLogo = $(".creation-settings-summary-logo", trigger);
  if (!url) {
    summaryLogo?.remove();
    return;
  }
  if (!summaryLogo) {
    summaryLogo = ensureSquareLogoImg("creation-settings-summary-logo", true);
    trigger.insertBefore(summaryLogo, summary);
  }
  applyLogoSrc(summaryLogo, path, url);
}

function renderRatioGrid(root) {
  const grid = $("#creation-ratio-grid", root);
  if (!grid) return;
  const s = state(root);
  const ratios = resolveModelRatios(s.mode, currentModel(root));
  const field = grid.closest(".creation-settings-field") || $("#creation-ratio-field", root);
  if (field) field.hidden = ratios.length === 0;
  if (!ratios.length) {
    grid.replaceChildren();
    return;
  }
  grid.replaceChildren(
    ...ratios.map((ratio) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "creation-ratio-option";
      btn.setAttribute("role", "radio");
      btn.dataset.value = ratio;
      btn.setAttribute("aria-checked", String(ratio === s.ratio));
      if (isTextOnlyRatio(ratio)) {
        btn.classList.add("creation-ratio-option--text");
      } else {
        const glyph = ratioGlyph(ratio);
        if (glyph) btn.append(glyph);
      }
      const text = document.createElement("span");
      text.className = "creation-ratio-option-label";
      text.textContent = ratioDisplayLabel(ratio);
      btn.append(text);
      return btn;
    }),
  );
}

function updateSummary(root) {
  const summary = $("#creation-settings-summary", root);
  if (!summary) return;
  const s = state(root);
  const model = currentModel(root);
  const durationLabel = isAutoDurationState(s.duration) ? "Auto" : s.duration;
  // Canvas ModelSettingsPopover trigger: model (+ ratio/resolution/duration).
  // Omni Reference is the product default — omit from summary; only surface
  // Mode when user switches to First & End Frame (or other non-omni tab).
  // Omni task type (Video edit/…) lives outside the trigger (Canvas ParamDropdown).
  const modePart =
    s.mode === "video" && s.videoToolTab !== "video-edit"
      ? videoToolLabel(s.videoToolTab, model, s.allModels)
      : null;
  const trigger = $("#creation-settings-trigger", root);
  if (!model) {
    summary.textContent = "";
    if (trigger) {
      trigger.hidden = true;
      trigger.disabled = true;
      trigger.setAttribute("aria-expanded", "false");
      trigger.removeAttribute("title");
      trigger.removeAttribute("aria-describedby");
    }
    const tip = $("#creation-settings-tooltip", root);
    if (tip) {
      tip.textContent = "";
      tip.hidden = true;
    }
    settingsSummaryCluster(root)?.classList.remove("is-truncated", "is-tooltip-open");
    closeSettingsPanel(root);
    renderOmniTaskOutside(root);
    updateCreditCost(root);
    return;
  }
  if (trigger) {
    trigger.hidden = false;
    trigger.disabled = false;
  }
  const parts = [
    s.modelLabel || s.modelId,
    modePart,
    s.ratio,
    resolutionDisplayLabel(root),
    s.mode === "video" ? durationLabel : null,
  ].filter(Boolean);
  const label = parts.join(" · ");
  summary.textContent = label;
  if (trigger) {
    trigger.removeAttribute("title");
    trigger.setAttribute("aria-label", label);
  }
  syncSettingsSummaryTooltip(root);
  renderOmniTaskOutside(root);
  updateCreditCost(root);
  persistCreationSettings(root);
}

function settingsSummaryCluster(root) {
  const trigger = $("#creation-settings-trigger", root);
  return $("#creation-settings-cluster", root) || trigger?.closest(".creation-settings-cluster") || null;
}

function syncSettingsSummaryTooltip(root) {
  const trigger = $("#creation-settings-trigger", root);
  const summary = $("#creation-settings-summary", root);
  const tip = $("#creation-settings-tooltip", root);
  const cluster = settingsSummaryCluster(root);
  const label = (summary?.textContent || "").trim();
  if (trigger) trigger.removeAttribute("title");
  if (tip) tip.textContent = label;
  const measure = () => {
    const truncated = Boolean(
      summary &&
        label &&
        trigger &&
        !trigger.hidden &&
        summary.scrollWidth > summary.clientWidth + 0.5,
    );
    cluster?.classList.toggle("is-truncated", truncated);
    if (tip) tip.hidden = !truncated;
    if (trigger) {
      if (truncated) trigger.setAttribute("aria-describedby", "creation-settings-tooltip");
      else trigger.removeAttribute("aria-describedby");
    }
    if (!truncated) cluster?.classList.remove("is-tooltip-open", "is-tooltip-dismissed");
    layoutSettingsSummaryTooltip(root);
  };
  if (typeof requestAnimationFrame === "function") requestAnimationFrame(measure);
  else measure();
}

/* Clamp the tooltip inside the viewport / creation box so a left-aligned
   max-content layer cannot extend document.scrollWidth, even while hidden. */
function layoutSettingsSummaryTooltip(root) {
  const tip = $("#creation-settings-tooltip", root);
  const cluster = settingsSummaryCluster(root);
  const boxEl = $("#creation-box", root) || root;
  if (!tip || !cluster) return;
  const margin = 12;
  const clusterRect = cluster.getBoundingClientRect();
  const boxRect = boxEl?.getBoundingClientRect?.();
  const viewportLeft = margin;
  const viewportRight = window.innerWidth - margin;
  const boxRight = boxRect ? boxRect.right - 8 : viewportRight;
  const boxLeft = boxRect ? boxRect.left + 8 : viewportLeft;
  const limitLeft = Math.max(viewportLeft, boxLeft);
  const limitRight = Math.min(viewportRight, boxRight);
  const preferredMax = Math.min(260, Math.max(0, limitRight - limitLeft));
  let left = 0;
  if (clusterRect.left + preferredMax > limitRight) {
    left = limitRight - preferredMax - clusterRect.left;
    if (clusterRect.left + left < limitLeft) {
      left = limitLeft - clusterRect.left;
    }
  }
  const maxWidth = Math.max(0, Math.min(preferredMax, limitRight - (clusterRect.left + left)));
  cluster.style.setProperty("--creation-settings-tooltip-left", `${left}px`);
  cluster.style.setProperty("--creation-settings-tooltip-max-width", `${maxWidth}px`);
}


function isSettingsSummaryTooltipVisible(root) {
  const tip = $("#creation-settings-tooltip", root);
  if (!tip || tip.hidden) return false;
  const cs = getComputedStyle(tip);
  if (cs.visibility !== "visible") return false;
  const width = parseFloat(cs.width);
  const opacity = Number(cs.opacity);
  return width > 1 && Number.isFinite(opacity) && opacity > 0.5;
}

function bindSettingsSummaryTooltip(root) {
  const trigger = $("#creation-settings-trigger", root);
  const summary = $("#creation-settings-summary", root);
  const cluster = settingsSummaryCluster(root);
  if (!trigger || !cluster) return;

  const relayout = () => syncSettingsSummaryTooltip(root);
  window.addEventListener("resize", relayout);
  if (typeof ResizeObserver === "function") {
    const observer = new ResizeObserver(relayout);
    observer.observe(trigger);
    observer.observe(cluster);
    if (summary) observer.observe(summary);
  }
  if (summary && typeof MutationObserver === "function") {
    new MutationObserver(relayout).observe(summary, {
      childList: true,
      characterData: true,
      subtree: true,
    });
  }

  let pressTimer = 0;
  const clearPressTimer = () => {
    if (pressTimer) {
      clearTimeout(pressTimer);
      pressTimer = 0;
    }
  };
  const hideTooltip = ({ dismissHover = false } = {}) => {
    cluster.classList.remove("is-tooltip-open");
    delete cluster.dataset.tooltipPress;
    if (dismissHover) cluster.classList.add("is-tooltip-dismissed");
  };
  const showTooltip = () => {
    if (!cluster.classList.contains("is-truncated")) return;
    if (cluster.classList.contains("is-tooltip-dismissed")) return;
    if (trigger.getAttribute("aria-expanded") === "true") return;
    cluster.classList.add("is-tooltip-open");
  };
  const clearDismissed = () => {
    cluster.classList.remove("is-tooltip-dismissed");
  };

  // Touch / pen: long-press reveals the full label. A short tap still opens settings.
  cluster.addEventListener("pointerdown", (event) => {
    if (event.pointerType === "mouse" || event.pointerType === "") return;
    if (!cluster.classList.contains("is-truncated")) return;
    clearPressTimer();
    pressTimer = setTimeout(() => {
      pressTimer = 0;
      showTooltip();
      cluster.dataset.tooltipPress = "1";
    }, 450);
  });
  cluster.addEventListener("pointerup", clearPressTimer);
  cluster.addEventListener("pointercancel", () => {
    clearPressTimer();
    hideTooltip();
  });
  cluster.addEventListener("pointerleave", () => {
    clearPressTimer();
    clearDismissed();
    if (!trigger.matches(":focus-visible")) hideTooltip();
  });
  document.addEventListener(
    "pointerdown",
    (event) => {
      if (!cluster.contains(event.target)) {
        clearDismissed();
        hideTooltip();
      }
    },
    true,
  );
  // Document-level Escape: the mouse may be on the trigger while focus is
  // elsewhere, so a root-only listener would miss it. Intercept only when the
  // tooltip is actually visible — a truncated summary alone must not eat Escape
  // (e.g. while the Skill dialog is open). Dismiss also suppresses CSS :hover
  // until the pointer leaves the cluster.
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    if (event.defaultPrevented) return;
    const panel = $("#creation-settings-panel", root);
    if (panel && !panel.hidden) return;
    if (!isSettingsSummaryTooltipVisible(root)) return;
    event.preventDefault();
    hideTooltip({ dismissHover: true });
  });
  trigger.addEventListener("blur", () => {
    if (!cluster.matches(":hover")) {
      clearDismissed();
      hideTooltip();
    }
  });
}

function syncSelectLabels(root) {
  const s = state(root);
  const modelBtn = $("#creation-model-trigger", root);
  const resolutionBtn = $("#creation-resolution", root);
  const modeBtn = $("#creation-video-tool", root);
  const modelLabel = $(".creation-settings-select-label", modelBtn);
  const resolutionLabel = $(".creation-settings-select-label", resolutionBtn);
  const modeLabel = $(".creation-settings-select-label", modeBtn);
  const draftOn = draftModeOn(root);
  if (modelLabel) modelLabel.textContent = s.modelLabel || s.modelId || "—";
  syncModelTriggerLogo(root);
  if (resolutionLabel) {
    resolutionLabel.textContent = draftOn
      ? draftResolutionLabel()
      : formatVideoResolutionLabel(s.resolution) || "—";
  }
  if (resolutionBtn) {
    // Draft is also a resolution option — keep the menu enabled.
    resolutionBtn.disabled = false;
    resolutionBtn.setAttribute("aria-disabled", "false");
  }
  if (modeLabel && s.mode === "video") {
    const model = currentModel(root);
    modeLabel.textContent = videoToolLabel(s.videoToolTab, model, s.allModels);
  }
  if (modelBtn) modelBtn.dataset.value = s.modelId;
  if (resolutionBtn) {
    resolutionBtn.dataset.value = draftOn
      ? DRAFT_MODE_RESOLUTION_OPTION
      : s.resolution;
  }
  if (modeBtn) modeBtn.dataset.value = s.videoToolTab;

  const draftToggle = $("#creation-draft-toggle", root);
  if (draftToggle) draftToggle.checked = Boolean(draftOn);

  const durationValue = $("#creation-duration-value", root);
  if (durationValue) {
    durationValue.textContent = isAutoDurationState(s.duration)
      ? "Auto"
      : s.duration || "—";
  }
}

function renderDurationSlider(root) {
  const field = $("#creation-duration-field", root);
  const modeBar = $("#creation-duration-mode", root);
  const slider = $("#creation-duration-slider", root);
  const range = $("#creation-duration-range", root);
  const ticks = $("#creation-duration-ticks", root);
  const autoHint = $("#creation-duration-auto-hint", root);
  const minEl = $("#creation-duration-min", root);
  const maxEl = $("#creation-duration-max", root);
  const valueEl = $("#creation-duration-value", root);
  if (!field || !range) return;

  const s = state(root);
  const model = currentModel(root);
  if (s.mode !== "video") {
    field.hidden = true;
    return;
  }

  const positive = resolvePositiveDurations(model);
  const locked = isDurationLockedToAuto(root);
  // Canvas: lock forces Auto; otherwise Auto UI only when model supports it
  // (or Seedance edit-with-video path which is already `locked`).
  const supportsAuto = locked || modelSupportsAutoDuration(model);
  // Omni without model durations: Canvas hides slider (output follows input video).
  const modelHasDurations = (model?.capabilities?.durations || []).length > 0;
  const showDurationControl =
    locked ||
    modelHasDurations ||
    (s.videoToolTab !== "video-edit" && positive.length > 0);

  if (!showDurationControl && !supportsAuto) {
    field.hidden = true;
    return;
  }
  field.hidden = false;

  if (locked && !isAutoDurationState(s.duration)) {
    s.duration = "-1";
  }

  if (supportsAuto && modeBar) {
    modeBar.hidden = false;
    modeBar.querySelectorAll("[data-duration-mode]").forEach((btn) => {
      const isAuto = btn.dataset.durationMode === "auto";
      const pressed = isAuto
        ? isAutoDurationState(s.duration)
        : !isAutoDurationState(s.duration);
      btn.setAttribute("aria-pressed", String(pressed));
      btn.disabled = locked;
    });
  } else if (modeBar) {
    modeBar.hidden = true;
  }

  const isAuto = supportsAuto && isAutoDurationState(s.duration);
  // Mode toggle stays in the slider header — never relocate (avoids size/position jump).
  if (slider) {
    slider.hidden = false;
    slider.dataset.durationMode = isAuto || locked ? "auto" : "custom";
  }
  if (autoHint) {
    const showHint = Boolean(isAuto || locked);
    autoHint.hidden = !showHint;
    autoHint.textContent = locked
      ? copy(
          "creation.durationLockedHint",
          "Video edit locks duration to Auto (follows the input video).",
        )
      : copy(
          "creation.durationAutoHint",
          "Credits are charged based on the actual video duration.",
        );
  }

  if (isAuto || locked) {
    if (valueEl) valueEl.textContent = copy("creation.durationAuto", "Auto");
    range.disabled = true;
    return;
  }

  if (!positive.length) {
    field.hidden = true;
    return;
  }
  if (!positive.includes(s.duration)) {
    s.duration = pickMaxPositiveDuration(positive);
  }
  const index = Math.max(0, positive.indexOf(s.duration));
  const maxIndex = Math.max(0, positive.length - 1);
  const single = positive.length < 2;
  if (slider) slider.classList.toggle("is-static", single);
  range.min = "0";
  range.max = String(maxIndex);
  range.value = String(index);
  range.disabled = single;
  const progress = maxIndex === 0 ? 100 : (index / maxIndex) * 100;
  range.style.setProperty("--creation-duration-progress", `${progress}%`);
  if (valueEl) valueEl.textContent = positive[index];
  if (minEl) minEl.textContent = positive[0] || "";
  if (maxEl) maxEl.textContent = positive[positive.length - 1] || "";

  if (ticks) {
    const track = document.createElement("div");
    track.className = "creation-duration-slider-tick-track";
    track.replaceChildren(
      ...positive.map((duration, i) => {
        const tick = document.createElement("span");
        tick.className = `creation-duration-slider-tick${i === index ? " is-active" : ""}`;
        const pos = maxIndex === 0 ? 0 : (i / maxIndex) * 100;
        tick.style.setProperty("--creation-duration-tick", `${pos}%`);
        return tick;
      }),
    );
    ticks.replaceChildren(track);
  }
}

function closeOmniTaskMenu(root) {
  const menu = $("#creation-omni-task-menu", root);
  const trigger = $("#creation-omni-task-trigger", root);
  if (menu) menu.hidden = true;
  if (trigger) trigger.setAttribute("aria-expanded", "false");
}

/** Canvas AIVideo toolbar: ParamDropdown sibling of ModelSettingsPopover. */
function renderOmniTaskOutside(root) {
  const host = $("#creation-omni-task", root);
  const trigger = $("#creation-omni-task-trigger", root);
  const label = $("#creation-omni-task-label", root);
  const menu = $("#creation-omni-task-menu", root);
  if (!host || !trigger || !label || !menu) return;

  const s = state(root);
  const show = showOmniTaskTypeSelector(root);
  host.hidden = !show;
  if (!show) {
    closeOmniTaskMenu(root);
    menu.replaceChildren();
    return;
  }

  const selected =
    SEEDANCE_TASK_OPTIONS.find((opt) => opt.id === s.seedanceTaskType) ||
    SEEDANCE_TASK_OPTIONS[1];
  label.textContent = localizeSeedanceTask(selected);
  trigger.dataset.value = selected.id;
  fillSelectMenu(
    menu,
    SEEDANCE_TASK_OPTIONS.map((opt) => ({
      id: opt.id,
      label: localizeSeedanceTask(opt),
    })),
    selected.id,
  );
}

/**
 * Canvas master GenerateCountPopover — options 1–4, default 1.
 * Image: always shown. Video: hidden in draft mode; billing forces quantity 1.
 * (Board ToolPanel uses the same 1–4 range via SliderParameter.)
 */
function billedQuantity(root) {
  const s = state(root);
  // Canvas AIVideo: billedQuantity = draftModeOn ? 1 : quantity
  if (s.mode === "video" && draftModeOn(root)) return 1;
  return clampQuantity(s.quantity);
}

function renderQuantitySlider(root) {
  const field = $("#creation-quantity-field", root);
  const range = $("#creation-quantity-range", root);
  const valueEl = $("#creation-quantity-value", root);
  const ticks = $("#creation-quantity-ticks", root);
  const labelEl = $("#creation-quantity-label", root);
  if (!field || !range) return;

  const s = state(root);
  s.quantity = clampQuantity(s.quantity);
  // Canvas master: draftModeOn ? null : <GenerateCountPopover />
  if (s.mode === "video" && draftModeOn(root)) {
    field.hidden = true;
    return;
  }
  field.hidden = false;
  range.min = String(QUANTITY_MIN);
  range.max = String(QUANTITY_MAX);
  range.step = "1";
  range.value = String(s.quantity);
  const span = QUANTITY_MAX - QUANTITY_MIN;
  const progress =
    span <= 0 ? 100 : ((s.quantity - QUANTITY_MIN) / span) * 100;
  range.style.setProperty("--creation-quantity-progress", `${progress}%`);
  if (valueEl) valueEl.textContent = String(s.quantity);
  if (labelEl) {
    labelEl.textContent = copy("creation.quantity", "Quantity");
  }
  if (ticks) {
    const track = document.createElement("div");
    track.className = "creation-quantity-slider-tick-track";
    const values = [];
    for (let n = QUANTITY_MIN; n <= QUANTITY_MAX; n += 1) values.push(n);
    track.replaceChildren(
      ...values.map((n) => {
        const tick = document.createElement("span");
        tick.className = `creation-quantity-slider-tick${
          n === s.quantity ? " is-active" : ""
        }`;
        const pos = span <= 0 ? 0 : ((n - QUANTITY_MIN) / span) * 100;
        tick.style.setProperty("--creation-quantity-tick", `${pos}%`);
        return tick;
      }),
    );
    ticks.replaceChildren(track);
  }
}

function applyParamFields(root) {
  const s = state(root);
  layoutSettingsFields(root);

  const model = currentModel(root);
  // Image + video resolution menus both come from the selected model's
  // capabilities.resolutions (Canvas TextToImage / AIVideo), not a fixed stub list.
  const resolutions = resolveModelResolutions(s.mode, model);
  if (!resolutions.includes(s.resolution)) {
    s.resolution = pickPreferredResolution(
      resolutions,
      preferredResolutionForMode(s.mode),
    );
  }
  if (s.mode === "video" && s.draftMode && !draftModeAvailable(root)) {
    s.draftMode = false;
    s.resolution = resolutionAfterLeavingDraft(s.resolution);
  }
  const selectedResolutionId = draftModeOn(root)
    ? DRAFT_MODE_RESOLUTION_OPTION
    : s.resolution;
  fillSelectMenu(
    $("#creation-resolution-menu", root),
    resolutionMenuValues(root, resolutions),
    selectedResolutionId,
  );

  const ratios = resolveModelRatios(s.mode, model);
  if (!ratios.includes(s.ratio)) {
    s.ratio = pickPreferredRatio(ratios, "16:9");
  }
  renderRatioGrid(root);

  const draftField = $("#creation-draft-field", root);
  if (s.mode === "video") {
    const positive = resolvePositiveDurations(model);
    const locked = isDurationLockedToAuto(root);
    if (locked) {
      // Canvas resolveOmniReferenceTaskParameters(EDIT) → duration '-1'
      s.duration = "-1";
    } else if (
      s.videoToolTab === "video-edit" &&
      !(model?.capabilities?.durations || []).length &&
      !isSeedance25Model(s.modelId)
    ) {
      // Non-seedance omni without durations → Auto (Canvas postpaid)
      s.duration = "-1";
    } else if (!isAutoDurationState(s.duration) && !positive.includes(s.duration)) {
      s.duration = pickMaxPositiveDuration(positive);
    }
    if (draftField) {
      const available = draftModeAvailable(root);
      draftField.hidden = !available;
      if (!available && s.draftMode) {
        s.draftMode = false;
        s.resolution = resolutionAfterLeavingDraft(s.resolution);
      }
    }
    renderDurationSlider(root);
  } else {
    const durationField = $("#creation-duration-field", root);
    if (durationField) durationField.hidden = true;
    if (draftField) draftField.hidden = true;
    if (s.draftMode) {
      s.draftMode = false;
      s.resolution = resolutionAfterLeavingDraft(s.resolution);
    }
  }
  renderQuantitySlider(root);
  renderOmniTaskOutside(root);
}

function applyPromptPlaceholder(root) {
  const s = state(root);
  const input = $("#creation-prompt-input", root);
  if (!input) return;
  const ph =
    s.mode === "image"
      ? copy(
          "creation.imagePlaceholder",
          "Describe the image you want to generate.",
        )
      : copy(
          "creation.videoPlaceholder",
          "Describe the video you want to generate, and use @ to reference materials.",
        );
  input.dataset.placeholder = ph;
  if (input.tagName === "TEXTAREA") input.placeholder = ph;
}

async function syncMode(root, mode, { focusTab = false } = {}) {
  const s = state(root);
  const nextMode = mode === "video" ? "video" : "image";
  const switching = s.mode !== nextMode;
  // Save the mode we are leaving so Image/Video stay independent.
  if (s.allModels?.length && switching) {
    persistCreationSettings(root);
    stashModeSession(root);
    closeMentionMenu(root);
  }

  s.mode = nextMode;
  root.dataset.mode = s.mode;

  const tabs = [...root.querySelectorAll("[data-creation-mode]")];
  tabs.forEach((btn) => {
    const selected = btn.dataset.creationMode === s.mode;
    btn.setAttribute("aria-selected", String(selected));
    btn.tabIndex = selected ? 0 : -1;
    if (focusTab && selected) btn.focus();
  });

  closeNestedMenus(root);

  const models = await loadCreationModels(s.mode);
  s.allModels = models;
  const retry = root.querySelector("#creation-retry");
  if (retry) retry.hidden = Boolean(models.length);
  root.classList.toggle("is-models-empty", !models.length);
  root.dispatchEvent(new CustomEvent("creation-models-status", { bubbles: true, detail: { mode: s.mode, count: models.length } }));

  // Reset ephemeral fields; restore overrides when a saved bucket exists.
  s.draftMode = false;
  s.seedanceTaskType = "edit";
  if (s.mode === "video") {
    s.videoToolTab = preferredVideoToolTab(null, models);
  }

  const restored = restoreCreationSettings(root);
  applyModelList(root);

  if (switching || !getCreationPromptText(root)) {
    restoreModeSession(root);
  }

  if (s.mode === "video") {
    // Keep restored tab when still valid for the selected model; else Omni-first.
    const tabsForModel = modeOptionsForModel(currentModel(root), s.allModels);
    if (!tabsForModel.some((tab) => tab.id === s.videoToolTab)) {
      s.videoToolTab = preferredVideoToolTab(currentModel(root), s.allModels);
    }
    renderVideoToolTabs(root);
  }
  // Re-bind plan to restored media without dropping the other mode's stash.
  applyCreationMediaPlan(root, currentModel(root));
  renderVideoToolTabs(root);

  // First visit: product defaults. Returning visit: only clamp invalid fields.
  applyInitialParamDefaults(root, { force: !restored });
  applyParamFields(root);
  // Canvas: only lock Auto when Omni task selector is visible + task=edit (has video).
  if (isDurationLockedToAuto(root)) s.duration = "-1";
  renderDurationSlider(root);
  syncSelectLabels(root);
  updateSummary(root);
  applyPromptPlaceholder(root);
  syncSubmitEnabled(root);
}

function setVideoToolTab(root, tabId) {
  const s = state(root);
  if (s.mode !== "video") return;
  const prevTab = s.videoToolTab;
  const prevModelId = s.modelId;
  const prevModelLabel = s.modelLabel;
  const current = s.allModels.find((item) => item.id === s.modelId);
  const options = modeOptionsForModel(current, s.allModels);
  const allowed = options.some((tab) => tab.id === tabId)
    ? tabId
    : preferredVideoToolTab(current, s.allModels);

  // Probe model retarget for this tab without committing yet.
  s.videoToolTab = allowed;
  ensureModelFitsVideoToolTab(root);
  const preferred =
    s.allModels.find((item) => item.id === s.modelId) || s.allModels[0] || null;
  // Canvas: incompatible layout/limits → block, keep media + previous tab/model.
  if (!applyCreationMediaPlan(root, preferred, { videoToolTab: allowed })) {
    s.videoToolTab = prevTab;
    s.modelId = prevModelId;
    s.modelLabel = prevModelLabel;
    renderVideoToolTabs(root);
    fillModelProviderMenu($("#creation-model-menu", root), s.allModels, s.modelId);
    return;
  }

  // Canvas locks Auto only for Omni Video-edit with an uploaded video.
  // Otherwise Seedance / models with durations keep Custom selectable.
  if (isDurationLockedToAuto(root)) {
    s.duration = "-1";
  } else if (isAutoDurationState(s.duration) || allowed !== "video-edit") {
    const positive = resolvePositiveDurations(
      s.allModels.find((item) => item.id === s.modelId) || currentModel(root),
    );
    if (positive.length && (allowed !== "video-edit" || isAutoDurationState(s.duration))) {
      // Leaving Omni Auto, or entering First&End: land on max positive duration.
      if (allowed !== "video-edit" || !modelSupportsAutoDuration(currentModel(root))) {
        s.duration = pickMaxPositiveDuration(positive);
      }
    }
  }
  s.modelId = preferred?.id || "";
  s.modelLabel = preferred?.label || preferred?.id || "";
  fillModelProviderMenu($("#creation-model-menu", root), s.allModels, s.modelId);
  renderVideoToolTabs(root);
  applyParamFields(root);
  syncSelectLabels(root);
  updateSummary(root);
}

function selectedSkillLine(root) {
  const skill = typeof root.getSelectedSkill === "function" ? root.getSelectedSkill() : root.selectedSkill;
  const name = skill?.skillName && String(skill.skillName).trim();
  return name ? copy("composer.creation.skill", "Skill") + ": " + name : null;
}

function attachmentMappingLines(root) {
  const items = (typeof getCreationMediaItems === "function" ? getCreationMediaItems(root) : []) || [];
  const lines = [];
  items.forEach((item, index) => {
    const file = item?.file;
    if (!file) return;
    const token = item.token || (item.kind === "video" ? "Video" : item.kind === "audio" ? "Audio" : "Image") + String(item.tokenIndex || index + 1);
    const role = item.slotRole || item.role ? ` role=${item.slotRole || item.role}` : "";
    lines.push(`@${token} = ${copy("creation.referenceMedia", "Reference media")} ${index + 1} (${file.name})${role}`);
  });
  return lines;
}

function buildDraft(root) {
  const s = state(root);
  const text = getCreationPromptText(root).trim();
  if (!text) return null;
  if (!hasValidModel(root)) return null;
  const model = currentModel(root);
  const header = [
    copy("composer.creation." + s.mode, s.mode === "video" ? "Video" : "Image"),
    model?.submitModel || s.modelLabel || s.modelId,
    s.mode === "video"
      ? videoToolLabel(s.videoToolTab, model, s.allModels)
      : null,
    showOmniTaskTypeSelector(root)
      ? `${copy("creation.omniTask", "Omni task type")}: ${s.seedanceTaskType}`
      : null,
    s.ratio,
    draftModeOn(root)
      ? draftResolutionLabel()
      : formatVideoResolutionLabel(s.resolution),
    s.mode === "video"
      ? isAutoDurationState(s.duration)
        ? copy("creation.durationAuto", "Auto")
        : `${copy("creation.duration", "Duration")}: ${s.duration}`
      : null,
    `${copy("creation.quantity", "Quantity")}: ${billedQuantity(root)}`,
  ]
    .filter(Boolean)
    .join(" · ");
  const skill = selectedSkillLine(root);
  const mapping = attachmentMappingLines(root);
  return [skill, header, ...mapping, text].filter(Boolean).join("\n");
}

async function submit(root) {
  if (!getCreationPromptText(root).trim()) {
    toast(copy("errors.inputRequired", "Enter a prompt"));
    $("#creation-prompt-input", root)?.focus?.();
    syncSubmitEnabled(root);
    return;
  }
  if (!hasValidModel(root)) {
    toast(copy("composer.creation.modelsFailed", "Could not load models. Please retry."));
    syncSubmitEnabled(root);
    return;
  }
  if (mediaPending(root)) {
    toast(copy(
      "creation.modelSwitchUploadPending",
      "Wait for uploads to finish before sending",
    ));
    syncSubmitEnabled(root);
    return;
  }
  if (isMediaBlocked(root)) {
    syncSubmitEnabled(root);
    return;
  }
  const prompt = buildDraft(root);
  if (!prompt) {
    toast(copy("errors.inputRequired", "Enter a prompt"));
    $("#creation-prompt-input", root)?.focus?.();
    syncSubmitEnabled(root);
    return;
  }
  const btn = $("#creation-submit", root);
  if (!btn || btn.disabled || btn.getAttribute("aria-busy") === "true") return;
  btn.disabled = true;
  btn.setAttribute("aria-busy", "true");
  btn.classList.remove("is-ready");
  root.inert = true;
  syncSubmitEnabled(root);
  try {
    const service = window.topviewHomeServices;
    if (typeof service?.sendCreation === "function") {
      await service.sendCreation({ prompt, files: getCreationMediaFiles(root) });
      setCreationPromptText(root, "");
      clearCreationMedia(root);
      clearCurrentModeSession(root);
      return;
    }
    $("#creation-prompt-input", root)?.focus?.();
    toast(copy("composer.openFromSidebar", "Open from the host chat to send this prompt"));
  } catch (error) {
    toast(localizeHomeError(error, { fallback: "composer.addFailed", scope: "compose-draft" }));
  } finally {
    btn.removeAttribute("aria-busy");
    root.inert = false;
    syncSubmitEnabled(root);
  }
}

function bindModeKeyboard(root) {
  const tablist = $(".creation-mode", root);
  if (!tablist) return;
  tablist.addEventListener("keydown", (event) => {
    const tabs = [...tablist.querySelectorAll("[data-creation-mode]")];
    const index = tabs.indexOf(document.activeElement);
    if (index < 0) return;
    let next = -1;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") next = (index + 1) % tabs.length;
    if (event.key === "ArrowLeft" || event.key === "ArrowUp") next = (index - 1 + tabs.length) % tabs.length;
    if (event.key === "Home") next = 0;
    if (event.key === "End") next = tabs.length - 1;
    if (next < 0) return;
    event.preventDefault();
    void syncMode(root, tabs[next].dataset.creationMode, { focusTab: true });
  });
}

function openNestedMenu(selectBtn, menu) {
  closeNestedMenus(selectBtn.closest("#creation-box, #creation-prompt, form") || document);
  menu.hidden = false;
  selectBtn.setAttribute("aria-expanded", "true");
  if (menu.id === "creation-model-menu") {
    const selectedOpt = menu.querySelector(
      '.creation-settings-option[aria-selected="true"]',
    );
    const group = selectedOpt?.closest(".creation-model-provider-group");
    const providerId = group
      ? $(".creation-model-provider-group__trigger", group)?.dataset.providerId
      : null;
    if (providerId) setExpandedModelProvider(menu, providerId);
  }
  const options = [...menu.querySelectorAll(".creation-settings-option")];
  const selected =
    options.find((node) => node.getAttribute("aria-selected") === "true") ||
    options[0];
  selected?.focus();
}

function selectModelOrExtra(root, option) {
  const menu = option.closest(".creation-settings-menu");
  if (menu?.id === "creation-omni-task-menu") {
    const s = state(root);
    s.seedanceTaskType = option.dataset.value || "edit";
    // Canvas resolveOmniReferenceTaskParameters: edit → Auto duration
    if (s.seedanceTaskType === "edit" && showOmniTaskTypeSelector(root)) {
      s.duration = "-1";
    } else if (isAutoDurationState(s.duration)) {
      s.duration = pickMaxPositiveDuration(
        resolvePositiveDurations(currentModel(root)),
      );
    }
    closeOmniTaskMenu(root);
    applyParamFields(root);
    syncSelectLabels(root);
    updateSummary(root);
    $("#creation-omni-task-trigger", root)?.focus();
    return;
  }
  const field = option.closest(".creation-settings-field");
  const selectBtn = $(".creation-settings-select", field);
  const s = state(root);
  const id = option.dataset.value;
  const label = option.textContent || id;

  if (field?.dataset.field === "model") {
    const prevModelId = s.modelId;
    const prevModelLabel = s.modelLabel;
    const prevTab = s.videoToolTab;
    const model = s.models.find((item) => item.id === id);
    let nextTab = s.videoToolTab;
    // Canvas: after model change, modeOptions shrink to tabs this model supports.
    if (s.mode === "video" && model) {
      const tabs = modeOptionsForModel(model, s.allModels);
      if (!tabs.some((tab) => tab.id === nextTab)) {
        nextTab = preferredVideoToolTab(model, s.allModels);
      }
    }
    // Canvas validateVideoModelSwitchCompatibility: block + keep media when incompatible.
    s.modelId = id;
    s.modelLabel = model?.label || label;
    s.videoToolTab = nextTab;
    if (!applyCreationMediaPlan(root, model || null, { videoToolTab: nextTab })) {
      s.modelId = prevModelId;
      s.modelLabel = prevModelLabel;
      s.videoToolTab = prevTab;
      fillModelProviderMenu($("#creation-model-menu", root), s.models, s.modelId);
      renderVideoToolTabs(root);
      closeNestedMenus(root);
      selectBtn?.focus();
      return;
    }
    if (s.mode === "video") renderVideoToolTabs(root);
    applyParamFields(root);
  } else if (field?.dataset.field === "video-tool") {
    setVideoToolTab(root, id);
    closeNestedMenus(root);
    selectBtn?.focus();
    return;
  } else if (
    field?.dataset.field === "resolution" ||
    field?.dataset.field === "resolution-slot"
  ) {
    // Draft option ↔ switch share draftMode; other tiers clear draft.
    if (id === DRAFT_MODE_RESOLUTION_OPTION && draftModeAvailable(root)) {
      s.draftMode = true;
    } else {
      s.draftMode = false;
      s.resolution = id;
    }
  }

  menu.querySelectorAll(".creation-settings-option").forEach((node) => {
    node.setAttribute("aria-selected", String(node === option));
  });
  closeNestedMenus(root);
  applyParamFields(root);
  syncSelectLabels(root);
  updateSummary(root);
  selectBtn?.focus();
}

function bindSettings(root) {
  root.addEventListener("click", (event) => {
    const settingsTrigger = event.target.closest("#creation-settings-trigger");
    if (settingsTrigger && root.contains(settingsTrigger)) {
      event.preventDefault();
      const cluster = settingsTrigger.closest(".creation-settings-cluster");
      if (cluster?.dataset.tooltipPress === "1") {
        delete cluster.dataset.tooltipPress;
        return;
      }
      cluster?.classList.remove("is-tooltip-open");
      toggleSettingsPanel(root);
      return;
    }

    const durationModeBtn = event.target.closest("[data-duration-mode]");
    if (durationModeBtn && root.contains(durationModeBtn)) {
      if (durationModeBtn.disabled || isDurationLockedToAuto(root)) return;
      const s = state(root);
      const model = currentModel(root);
      if (durationModeBtn.dataset.durationMode === "auto") {
        s.duration = "-1";
      } else if (isAutoDurationState(s.duration)) {
        s.duration = pickMaxPositiveDuration(resolvePositiveDurations(model));
      }
      renderDurationSlider(root);
      syncSelectLabels(root);
      updateSummary(root);
      return;
    }

    const omniTaskTrigger = event.target.closest("#creation-omni-task-trigger");
    if (omniTaskTrigger && root.contains(omniTaskTrigger)) {
      event.preventDefault();
      const menu = $("#creation-omni-task-menu", root);
      if (!menu) return;
      const open = omniTaskTrigger.getAttribute("aria-expanded") === "true";
      if (open) {
        closeOmniTaskMenu(root);
      } else {
        // Close settings nested menus but keep omni host free to open
        root.querySelectorAll(".creation-settings-menu").forEach((node) => {
          if (node.id === "creation-omni-task-menu") return;
          node.hidden = true;
        });
        root.querySelectorAll(".creation-settings-select").forEach((btn) => {
          btn.setAttribute("aria-expanded", "false");
        });
        closeSettingsPanel(root);
        menu.hidden = false;
        omniTaskTrigger.setAttribute("aria-expanded", "true");
      }
      return;
    }

    const omniTaskOpt = event.target.closest(
      "#creation-omni-task-menu .creation-settings-option",
    );
    if (omniTaskOpt && root.contains(omniTaskOpt)) {
      event.preventDefault();
      const s = state(root);
      s.seedanceTaskType = omniTaskOpt.dataset.value || "edit";
      // Canvas resolveOmniReferenceTaskParameters: edit → Auto duration
      if (s.seedanceTaskType === "edit" && showOmniTaskTypeSelector(root)) {
        s.duration = "-1";
      } else if (isAutoDurationState(s.duration)) {
        s.duration = pickMaxPositiveDuration(
          resolvePositiveDurations(currentModel(root)),
        );
      }
      closeOmniTaskMenu(root);
      applyParamFields(root);
      syncSelectLabels(root);
      updateSummary(root);
      return;
    }

    const ratioOpt = event.target.closest(".creation-ratio-option");
    if (ratioOpt && root.contains(ratioOpt)) {
      const s = state(root);
      s.ratio = ratioOpt.dataset.value;
      renderRatioGrid(root);
      updateSummary(root);
      return;
    }

    // Canvas VideoModelSelector: accordion toggle (one open provider group)
    const providerTrigger = event.target.closest(
      ".creation-model-provider-group__trigger",
    );
    if (providerTrigger && root.contains(providerTrigger)) {
      event.preventDefault();
      const menu = providerTrigger.closest(".creation-settings-menu");
      const providerId = providerTrigger.dataset.providerId || "";
      const open = providerTrigger.getAttribute("aria-expanded") === "true";
      setExpandedModelProvider(menu, open ? null : providerId);
      return;
    }

    const option = event.target.closest(".creation-settings-option");
    if (option && root.contains(option)) {
      selectModelOrExtra(root, option);
      return;
    }

    const selectBtn = event.target.closest(".creation-settings-select");
    if (selectBtn && root.contains(selectBtn)) {
      const field = selectBtn.closest(".creation-settings-field");
      const menu = $(".creation-settings-menu", field);
      if (!menu) return;
      const willOpen = menu.hidden;
      closeNestedMenus(root);
      if (willOpen) openNestedMenu(selectBtn, menu);
    }
  });

  root.addEventListener("keydown", (event) => {
    const selectBtn = event.target.closest?.(".creation-settings-select");
    if (selectBtn && root.contains(selectBtn)) {
      if (event.key === "ArrowDown" || event.key === "Enter" || event.key === " ") {
        const field = selectBtn.closest(".creation-settings-field");
        const menu = $(".creation-settings-menu", field);
        if (menu?.hidden) {
          event.preventDefault();
          openNestedMenu(selectBtn, menu);
        }
      }
      return;
    }

    const option = event.target.closest?.(".creation-settings-option");
    if (!option || !root.contains(option)) return;
    const menu = option.closest(".creation-settings-menu");
    const options = [...menu.querySelectorAll(".creation-settings-option")];
    const index = options.indexOf(option);
    if (event.key === "Escape") {
      event.preventDefault();
      closeNestedMenus(root);
      const field = option.closest(".creation-settings-field");
      $(".creation-settings-select", field)?.focus();
      return;
    }
    if (event.key === "ArrowDown") {
      event.preventDefault();
      options[(index + 1) % options.length]?.focus();
      return;
    }
    if (event.key === "ArrowUp") {
      event.preventDefault();
      options[(index - 1 + options.length) % options.length]?.focus();
      return;
    }
    if (event.key === "Home") {
      event.preventDefault();
      options[0]?.focus();
      return;
    }
    if (event.key === "End") {
      event.preventDefault();
      options[options.length - 1]?.focus();
      return;
    }
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      selectModelOrExtra(root, option);
    }
  });

  document.addEventListener(
    "pointerdown",
    (event) => {
      const omniHost = $("#creation-omni-task", root);
      const omniMenu = $("#creation-omni-task-menu", root);
      if (omniMenu && !omniMenu.hidden && !omniHost?.contains(event.target)) {
        closeOmniTaskMenu(root);
      }

      const openMenu = root.querySelector(".creation-settings-menu:not([hidden])");
      if (openMenu && openMenu.id !== "creation-omni-task-menu") {
        const field = openMenu.closest(".creation-settings-field");
        const selectBtn = field
          ? $(".creation-settings-select", field)
          : null;
        const inside =
          openMenu.contains(event.target) ||
          selectBtn?.contains(event.target);
        if (!inside) closeNestedMenus(root);
      }

      const panel = $("#creation-settings-panel", root);
      const trigger = $("#creation-settings-trigger", root);
      if (!panel || panel.hidden) return;
      if (panel.contains(event.target) || trigger?.contains(event.target)) return;
      closeSettingsPanel(root);
    },
    true,
  );

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    const omniMenu = $("#creation-omni-task-menu", root);
    if (omniMenu && !omniMenu.hidden) {
      closeOmniTaskMenu(root);
      $("#creation-omni-task-trigger", root)?.focus();
      return;
    }
    const panel = $("#creation-settings-panel", root);
    if (!panel || panel.hidden) return;
    const openMenu = root.querySelector(".creation-settings-menu:not([hidden])");
    if (openMenu) {
      closeNestedMenus(root);
      return;
    }
    closeSettingsPanel(root, { restoreFocus: true });
  });
}

export function bindCreationPrompt(root = ($("#creation-box") || $("#creation-prompt"))) {
  if (!root || root.dataset.bound === "1") return root;
  root.dataset.bound = "1";
  const submitBtn = $("#creation-submit", root);
  if (submitBtn) {
    ensureSubmitIcon(submitBtn);
    submitBtn.setAttribute("aria-label", copy("creation.send", "Send"));
    submitBtn.title = copy("creation.sendHint", "Send (⌘/Ctrl+Enter)");
  }
  bindCreationMedia(root);
  bindCreationMention(root);
  void syncMode(root, readLastCreationMode());
  bindModeKeyboard(root);
  bindSettings(root);
  bindSettingsSummaryTooltip(root);
  const relayoutSettings = () => {
    layoutSettingsPanel(root);
    syncSettingsSummaryTooltip(root);
  };
  window.addEventListener("resize", relayoutSettings);
  window.addEventListener("scroll", relayoutSettings, true);
  root.addEventListener("click", (event) => {
    const modeBtn = event.target.closest("[data-creation-mode]");
    if (!modeBtn || !root.contains(modeBtn)) return;
    void syncMode(root, modeBtn.dataset.creationMode);
  });
  root.addEventListener("submit", (event) => {
    event.preventDefault();
    void submit(root);
  });
  root.addEventListener("creation-prompt-change", () => {
    // Prompt @VideoN tokens also gate Canvas hasOmniReferenceVideo
    renderOmniTaskOutside(root);
    updateSummary(root);
    syncSubmitEnabled(root);
  });
  root.addEventListener("creation-media-change", () => {
    applyParamFields(root);
    syncSelectLabels(root);
    updateSummary(root);
    syncSubmitEnabled(root);
  });
  const durationRange = $("#creation-duration-range", root);
  durationRange?.addEventListener("input", () => {
    const s = state(root);
    const positive = resolvePositiveDurations(currentModel(root));
    const index = Math.round(Number(durationRange.value) || 0);
    const next = positive[index];
    if (!next) return;
    s.duration = next;
    renderDurationSlider(root);
    syncSelectLabels(root);
    updateSummary(root);
  });
  const quantityRange = $("#creation-quantity-range", root);
  quantityRange?.addEventListener("input", () => {
    const s = state(root);
    s.quantity = clampQuantity(quantityRange.value);
    renderQuantitySlider(root);
    persistCreationSettings(root);
    updateCreditCost(root);
  });
  const draftToggle = $("#creation-draft-toggle", root);
  draftToggle?.addEventListener("change", () => {
    setDraftModeEnabled(root, Boolean(draftToggle.checked));
    closeNestedMenus(root);
  });
  const input = $("#creation-prompt-input", root);
  input?.addEventListener("input", () => syncSubmitEnabled(root));
  input?.addEventListener("keydown", (event) => {
    if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
      event.preventDefault();
      // Canvas: clear @ menu state before submit.
      closeMentionMenu(root);
      void submit(root);
    }
  });
  syncSubmitEnabled(root);
  return root;
}

export { buildDraft, syncMode, updateCreditCost, state as creationState, syncSubmitEnabled, hasValidModel, mediaPending };
