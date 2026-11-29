/**
 * Model / tab switch media compatibility — mirrored from Canvas
 * packages/widget/src/panels/AIVideo/utils/modelSwitchCompatibility.ts
 *
 * Incompatible switch → block + keep media (never silent prune).
 */
import { VideoUploadLayout } from "./creation-media-plan.mjs";
import { hasMessage, t } from "./locale.mjs";

function copy(key, fallback, values) {
  return hasMessage(key) ? t(key, values) : fallback;
}

function countByKind(items, kind) {
  return (items || []).filter((item) => item.kind === kind).length;
}

function hasPhysicalInput(items, layout) {
  if ((items || []).length > 0) return true;
  return false;
}

function hasFirstFrame(items) {
  return (items || []).some(
    (item) => item.kind === "image" && (item.role === "first" || item.role === "reference"),
  );
}

function hasEndFrame(items) {
  return (items || []).some((item) => item.kind === "image" && item.role === "end");
}

/**
 * Canvas isLosslessLayoutSwitch — only these layout moves keep existing media.
 */
export function isLosslessLayoutSwitch(currentLayout, targetLayout, items) {
  if (!hasPhysicalInput(items, currentLayout) || currentLayout === targetLayout) {
    return true;
  }
  if (
    currentLayout === VideoUploadLayout.SINGLE_FRAME &&
    targetLayout === VideoUploadLayout.FIRST_END_FRAMES
  ) {
    return true;
  }
  if (
    currentLayout === VideoUploadLayout.FIRST_END_FRAMES &&
    targetLayout === VideoUploadLayout.SINGLE_FRAME
  ) {
    return !hasEndFrame(items);
  }
  return false;
}

function validateCountsAndTypes(items, plan) {
  const imageCount = countByKind(items, "image");
  const videoCount = countByKind(items, "video");
  const audioCount = countByKind(items, "audio");
  if (!plan.allowsImages && imageCount > 0) {
    return copy(
      "creation.mediaTypeNotSupported",
      "{{kind}} is not supported by this model",
      { kind: copy("creation.kindImage", "Image") },
    );
  }
  if (!plan.allowsVideos && videoCount > 0) {
    return copy(
      "creation.mediaTypeNotSupported",
      "{{kind}} is not supported by this model",
      { kind: copy("creation.kindVideo", "Video") },
    );
  }
  if (!plan.allowsAudios && audioCount > 0) {
    return copy(
      "creation.mediaTypeNotSupported",
      "{{kind}} is not supported by this model",
      { kind: copy("creation.kindAudio", "Audio") },
    );
  }
  if (items.length > plan.maxTotal) {
    return copy(
      "creation.totalUploadsExceeded",
      "At most {{count}} references for this model",
      { count: plan.maxTotal },
    );
  }
  if (imageCount > plan.maxImages) {
    return copy(
      "creation.imagesExceeded",
      "At most {{count}} images for this model",
      { count: plan.maxImages },
    );
  }
  if (videoCount > plan.maxVideos) {
    return copy(
      "creation.videosExceeded",
      "At most {{count}} videos for this model",
      { count: plan.maxVideos },
    );
  }
  if (audioCount > plan.maxAudios) {
    return copy(
      "creation.audiosExceeded",
      "At most {{count}} audio files for this model",
      { count: plan.maxAudios },
    );
  }
  return null;
}

/**
 * Frame layouts only accept image slots with matching roles.
 * Omni/reference keep kind counts via validateCountsAndTypes.
 */
function validateFrameRoles(items, plan) {
  if (
    plan.layout !== VideoUploadLayout.SINGLE_FRAME &&
    plan.layout !== VideoUploadLayout.FIRST_END_FRAMES
  ) {
    return null;
  }
  const allowed = new Set((plan.slots || []).map((slot) => slot.role));
  for (const item of items || []) {
    if (item.kind !== "image") {
      return copy(
        "creation.framesImagesOnly",
        "This model only accepts images for frames",
      );
    }
    // Lossless single→first-end: "first" stays; stray reference treated as first.
    if (item.role === "reference" && allowed.has("first")) continue;
    if (!allowed.has(item.role)) {
      return copy(
        "creation.modelSwitchLayoutIncompatible",
        "Current references do not match this model's upload layout",
      );
    }
  }
  return null;
}

/**
 * @returns {{ compatible: boolean, reason?: string }}
 */
export function validateCreationMediaForTarget({
  currentLayout,
  targetPlan,
  items,
}) {
  const list = items || [];
  if (list.some((item) => item.status === "uploading")) {
    return {
      compatible: false,
      reason: copy(
        "creation.modelSwitchUploadPending",
        "Wait for uploads to finish before switching models",
      ),
    };
  }
  if (!targetPlan || targetPlan.layout === VideoUploadLayout.NONE) {
    if (list.length === 0) return { compatible: true };
    return {
      compatible: false,
      reason: copy(
        "creation.modelSwitchLayoutIncompatible",
        "Current references do not match this model's upload layout",
      ),
    };
  }
  if (!isLosslessLayoutSwitch(currentLayout, targetPlan.layout, list)) {
    return {
      compatible: false,
      reason: copy(
        "creation.modelSwitchLayoutIncompatible",
        "Current references do not match this model's upload layout",
      ),
    };
  }
  const countError = validateCountsAndTypes(list, targetPlan);
  if (countError) return { compatible: false, reason: countError };
  const roleError = validateFrameRoles(list, targetPlan);
  if (roleError) return { compatible: false, reason: roleError };

  // Known duration against plan ceilings (upload path fails closed on unknown).
  let videoTotal = 0;
  let audioTotal = 0;
  let hasKnownVideo = false;
  let hasKnownAudio = false;
  for (const item of list) {
    const duration = item.durationSeconds;
    const known = typeof duration === "number" && Number.isFinite(duration) && duration > 0;
    if (item.kind === "video" && known) {
      hasKnownVideo = true;
      videoTotal += duration;
      const minSec = targetPlan.videoMinDurationSec;
      const maxSec = targetPlan.videoMaxDurationSec;
      const hasMin = typeof minSec === "number" && minSec > 0;
      const hasMax = typeof maxSec === "number" && maxSec > 0;
      const formatBound = (value) =>
        Number.isInteger(value) ? String(value) : String(Number(value.toFixed(1)));
      if ((hasMin && duration < minSec) || (hasMax && duration > maxSec)) {
        return {
          compatible: false,
          reason:
            hasMin && hasMax
              ? copy(
                  "creation.validation.videoDurationRange",
                  "This model supports videos between {{min}}s and {{max}}s.",
                  { min: formatBound(minSec), max: formatBound(maxSec) },
                )
              : hasMax && duration > maxSec
                ? copy(
                    "creation.validation.videoMaxDuration",
                    "Each video cannot exceed {{max}}s",
                    { max: formatBound(maxSec) },
                  )
                : copy(
                    "creation.validation.videoMinDuration",
                    "Each video must be at least {{min}}s",
                    { min: formatBound(minSec) },
                  ),
        };
      }
    }
    if (item.kind === "audio" && known) {
      hasKnownAudio = true;
      audioTotal += duration;
      if (
        typeof targetPlan.audioMinDurationSec === "number" &&
        duration < targetPlan.audioMinDurationSec
      ) {
        return {
          compatible: false,
          reason: copy(
            "creation.validation.audioMinDuration",
            "Audio too short. Minimum duration is {{min}}s",
            { min: targetPlan.audioMinDurationSec },
          ),
        };
      }
      if (
        typeof targetPlan.audioMaxDurationSec === "number" &&
        duration > targetPlan.audioMaxDurationSec
      ) {
        return {
          compatible: false,
          reason: copy(
            "creation.validation.audioMaxDuration",
            "Each audio cannot exceed {{max}}s",
            { max: targetPlan.audioMaxDurationSec },
          ),
        };
      }
    }
  }
  if (
    hasKnownVideo &&
    typeof targetPlan.videoMaxTotalDurationSec === "number" &&
    videoTotal > targetPlan.videoMaxTotalDurationSec
  ) {
    return {
      compatible: false,
      reason: copy(
        "creation.validation.videoTotalDuration",
        "Total video duration cannot exceed {{max}}s",
        { max: targetPlan.videoMaxTotalDurationSec },
      ),
    };
  }
  if (
    hasKnownAudio &&
    typeof targetPlan.audioMaxTotalDurationSec === "number" &&
    audioTotal > targetPlan.audioMaxTotalDurationSec
  ) {
    return {
      compatible: false,
      reason: copy(
        "creation.validation.audioTotalDuration",
        "Total audio duration cannot exceed {{max}}s",
        { max: targetPlan.audioMaxTotalDurationSec },
      ),
    };
  }

  return { compatible: true };
}

export function formatModelSwitchIncompatible(modelName, reason) {
  return copy(
    "creation.modelSwitchIncompatible",
    "Cannot switch to {{modelName}}: {{reason}}",
    { modelName: modelName || "model", reason: reason || "" },
  );
}

/**
 * After a compatible switch into frame layouts, normalize roles
 * (reference → first when only first slot exists / single-frame).
 */
export function normalizeItemsForPlan(items, plan) {
  if (!plan) return items || [];
  if (
    plan.layout !== VideoUploadLayout.SINGLE_FRAME &&
    plan.layout !== VideoUploadLayout.FIRST_END_FRAMES
  ) {
    return items || [];
  }
  const allowed = new Set((plan.slots || []).map((slot) => slot.role));
  return (items || []).map((item) => {
    if (item.kind !== "image") return item;
    if (allowed.has(item.role)) return item;
    if (item.role === "reference" && allowed.has("first")) {
      return { ...item, role: "first" };
    }
    return item;
  });
}
