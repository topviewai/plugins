/**
 * Local-file media validation — mirrored from Canvas
 * packages/widget/src/panels/AIVideo/utils/validateOmniReferenceFile.ts
 * + omniReferenceLimits duration/count gates
 * + first/end-frame imageSpecLimits geometry checks.
 */

import { hasMessage, t } from "./locale.mjs";

function copy(key, fallback, values) {
  return hasMessage(key) ? t(key, values) : fallback;
}

function optionalPositive(value) {
  return typeof value === "number" && Number.isFinite(value) && value > 0
    ? value
    : undefined;
}

function bytesToMbLabel(bytes) {
  return Math.max(1, Math.round(bytes / (1024 * 1024)));
}

function getFileExtension(fileName) {
  const match = String(fileName || "")
    .toLowerCase()
    .match(/(\.[a-z0-9]{2,5})$/);
  return match?.[1] || "";
}

function formatExtensionList(list) {
  return (list || [])
    .map((ext) => String(ext).replace(/^\./, "").toUpperCase())
    .join("/");
}

function knownDurationTotal(items, kind) {
  return (items || []).reduce((sum, item) => {
    if (item.kind !== kind) return sum;
    const sec = item.durationSeconds;
    return sum + (typeof sec === "number" && sec > 0 ? sec : 0);
  }, 0);
}

function knownTotalFileSize(items) {
  return (items || []).reduce((sum, item) => {
    const size = item.file?.size ?? item.fileSizeBytes;
    return sum + (typeof size === "number" && size > 0 ? size : 0);
  }, 0);
}

function validationMessages() {
  return {
    totalUploadsExceeded: (max) =>
      copy(
        "creation.validation.totalUploadsExceeded",
        "Total uploads cannot exceed {{max}}",
        { max },
      ),
    imagesExceeded: (max) =>
      copy(
        "composer.creation.referenceLimit",
        copy(
          "creation.validation.imagesExceeded",
          "Images cannot exceed {{max}}",
          { max },
        ),
        { max },
      ),
    imageResolutionRange: (min, max) =>
      copy(
        "creation.validation.imageResolutionRange",
        "Image resolution must be between {{min}}×{{min}} and {{max}}×{{max}}",
        { min, max },
      ),
    imageFileSize: (maxMb) =>
      copy(
        "creation.validation.imageFileSize",
        "Single image must be under {{max}}MB",
        { max: maxMb },
      ),
    imageWidthTooSmall: (min, width) =>
      copy(
        "creation.validation.imageWidthTooSmall",
        "Image width must be at least {{min}}px (current {{width}}px)",
        { min, width },
      ),
    imageWidthTooLarge: (max, width) =>
      copy(
        "creation.validation.imageWidthTooLarge",
        "Image width cannot exceed {{max}}px (current {{width}}px)",
        { max, width },
      ),
    imageHeightTooSmall: (min, height) =>
      copy(
        "creation.validation.imageHeightTooSmall",
        "Image height must be at least {{min}}px (current {{height}}px)",
        { min, height },
      ),
    imageHeightTooLarge: (max, height) =>
      copy(
        "creation.validation.imageHeightTooLarge",
        "Image height cannot exceed {{max}}px (current {{height}}px)",
        { max, height },
      ),
    imageAspectRatioTooNarrow: (minRatio, currentRatio) =>
      copy(
        "creation.validation.imageAspectRatioTooNarrow",
        "Image aspect ratio is too narrow ({{current}}). Minimum {{min}}.",
        { min: minRatio, current: Number(currentRatio.toFixed(2)) },
      ),
    imageAspectRatioTooWide: (maxRatio, currentRatio) =>
      copy(
        "creation.validation.imageAspectRatioTooWide",
        "Image aspect ratio is too wide ({{current}}). Maximum {{max}}.",
        { max: maxRatio, current: Number(currentRatio.toFixed(2)) },
      ),
    imageAspectRatioMismatch: () =>
      copy(
        "creation.validation.imageAspectRatioMismatch",
        "First and end frames must use the same aspect ratio.",
      ),
    videosExceeded: (max) =>
      copy(
        "creation.validation.videosExceeded",
        "Videos cannot exceed {{max}}",
        { max },
      ),
    videoFileSize: (maxMb) =>
      copy(
        "creation.validation.videoFileSize",
        "Single video must be under {{max}}MB",
        { max: maxMb },
      ),
    videoMinDuration: (minSec) =>
      copy(
        "creation.validation.videoMinDuration",
        "Each video must be at least {{min}}s",
        { min: minSec },
      ),
    videoMaxDuration: (maxSec) =>
      copy(
        "creation.validation.videoMaxDuration",
        "Each video cannot exceed {{max}}s",
        { max: maxSec },
      ),
    videoDurationRange: (minSec, maxSec) =>
      copy(
        "creation.validation.videoDurationRange",
        "This model supports videos between {{min}}s and {{max}}s.",
        { min: minSec, max: maxSec },
      ),
    videoTotalDuration: (maxSec) =>
      copy(
        "creation.validation.videoTotalDuration",
        "Total video duration cannot exceed {{max}}s",
        { max: maxSec },
      ),
    videoMaxResolution: (max) =>
      copy(
        "creation.validation.videoMaxResolution",
        "Video resolution cannot exceed {{max}}×{{max}}",
        { max },
      ),
    videoWidthTooSmall: (min, width) =>
      copy(
        "creation.validation.videoWidthTooSmall",
        "Video width must be at least {{min}}px (current {{width}}px)",
        { min, width },
      ),
    videoWidthTooLarge: (max, width) =>
      copy(
        "creation.validation.videoWidthTooLarge",
        "Video width cannot exceed {{max}}px (current {{width}}px)",
        { max, width },
      ),
    videoHeightTooSmall: (min, height) =>
      copy(
        "creation.validation.videoHeightTooSmall",
        "Video height must be at least {{min}}px (current {{height}}px)",
        { min, height },
      ),
    videoHeightTooLarge: (max, height) =>
      copy(
        "creation.validation.videoHeightTooLarge",
        "Video height cannot exceed {{max}}px (current {{height}}px)",
        { max, height },
      ),
    videoResolutionTooLow: (minEdge, width, height) =>
      copy(
        "creation.validation.videoResolutionTooLow",
        "Video resolution is too low ({{width}}×{{height}}). Minimum about {{min}}×{{min}}.",
        { min: minEdge, width, height },
      ),
    videoResolutionTooHigh: (maxEdge, width, height) =>
      copy(
        "creation.validation.videoResolutionTooHigh",
        "Video resolution is too high ({{width}}×{{height}}). Maximum about {{max}}×{{max}}.",
        { max: maxEdge, width, height },
      ),
    videoAspectRatioTooNarrow: (minRatio, currentRatio) =>
      copy(
        "creation.validation.videoAspectRatioTooNarrow",
        "Video aspect ratio is too narrow ({{current}}). Minimum {{min}}.",
        { min: minRatio, current: Number(currentRatio.toFixed(2)) },
      ),
    videoAspectRatioTooWide: (maxRatio, currentRatio) =>
      copy(
        "creation.validation.videoAspectRatioTooWide",
        "Video aspect ratio is too wide ({{current}}). Maximum {{max}}.",
        { max: maxRatio, current: Number(currentRatio.toFixed(2)) },
      ),
    videoDurationUnknown: () =>
      copy(
        "creation.validation.videoDurationUnknown",
        "Unable to read video duration. Try again or re-upload the video.",
      ),
    audiosExceeded: (max) =>
      copy(
        "creation.validation.audiosExceeded",
        "Audio files cannot exceed {{max}}",
        { max },
      ),
    audioMinDuration: (minSec) =>
      copy(
        "creation.validation.audioMinDuration",
        "Audio too short. Minimum duration is {{min}}s",
        { min: minSec },
      ),
    audioMaxDuration: (maxSec) =>
      copy(
        "creation.validation.audioMaxDuration",
        "Each audio cannot exceed {{max}}s",
        { max: maxSec },
      ),
    audioTotalDuration: (maxSec) =>
      copy(
        "creation.validation.audioTotalDuration",
        "Total audio duration cannot exceed {{max}}s",
        { max: maxSec },
      ),
    audioDurationUnknown: () =>
      copy(
        "creation.validation.audioDurationUnknown",
        "Unable to read audio duration. Try again or re-upload the audio.",
      ),
    audioFileSize: (maxMb) =>
      copy(
        "creation.validation.audioFileSize",
        "Single audio must be under {{max}}MB",
        { max: maxMb },
      ),
    totalFileSize: (maxMb) =>
      copy(
        "creation.validation.totalFileSize",
        "Total media size cannot exceed {{max}}MB",
        { max: maxMb },
      ),
    invalidFormat: (formats) =>
      copy(
        "creation.validation.invalidFormat",
        "Unsupported file format. Allowed: {{formats}}",
        { formats },
      ),
    mediaTypeNotSupported: (type) =>
      copy(
        "creation.validation.mediaTypeNotSupported",
        "This model does not support {{type}} references.",
        { type },
      ),
    failedToReadFile: () =>
      copy(
        "creation.validation.failedToReadFile",
        "Failed to read file, please try another file",
      ),
  };
}

function hasImageHeader(file) {
  // Too small or missing a real image header: never start a decode that can hang.
  if (!file || file.size < 24) return false;
  return true;
}

function getImageDimensions(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    let timer;
    const settle = (fn, value) => {
      if (timer) clearTimeout(timer);
      URL.revokeObjectURL(url);
      fn(value);
    };
    timer = setTimeout(() => settle(reject, new Error("Unable to read image dimensions.")), 400);
    image.onload = () => settle(resolve, { width: image.naturalWidth, height: image.naturalHeight });
    image.onerror = () => settle(reject, new Error("Unable to read image dimensions."));
    image.src = url;
  });
}

function getVideoMetadata(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const video = document.createElement("video");
    video.preload = "metadata";
    video.onloadedmetadata = () => {
      URL.revokeObjectURL(url);
      resolve({
        duration: video.duration,
        width: video.videoWidth,
        height: video.videoHeight,
      });
    };
    video.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Unable to read video metadata."));
    };
    video.src = url;
  });
}

function getAudioDuration(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const audio = document.createElement("audio");
    audio.preload = "metadata";
    audio.onloadedmetadata = () => {
      URL.revokeObjectURL(url);
      resolve(audio.duration);
    };
    audio.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Unable to read audio duration."));
    };
    audio.src = url;
  });
}

function validateVideoGeometry(width, height, limits, messages) {
  if (!(width > 0 && height > 0)) return null;
  if (limits.videoMinWidth != null && width < limits.videoMinWidth) {
    return messages.videoWidthTooSmall(limits.videoMinWidth, width);
  }
  if (limits.videoMaxWidth != null && width > limits.videoMaxWidth) {
    return messages.videoWidthTooLarge(limits.videoMaxWidth, width);
  }
  if (limits.videoMinHeight != null && height < limits.videoMinHeight) {
    return messages.videoHeightTooSmall(limits.videoMinHeight, height);
  }
  if (limits.videoMaxHeight != null && height > limits.videoMaxHeight) {
    return messages.videoHeightTooLarge(limits.videoMaxHeight, height);
  }
  const pixels = width * height;
  if (limits.videoMinPixels != null && pixels < limits.videoMinPixels) {
    return messages.videoResolutionTooLow(
      Math.round(Math.sqrt(limits.videoMinPixels)),
      width,
      height,
    );
  }
  if (limits.videoMaxPixels != null && pixels > limits.videoMaxPixels) {
    return messages.videoResolutionTooHigh(
      Math.round(Math.sqrt(limits.videoMaxPixels)),
      width,
      height,
    );
  }
  const aspectRatio = width / height;
  if (
    limits.videoMinAspectRatio != null &&
    aspectRatio < limits.videoMinAspectRatio
  ) {
    return messages.videoAspectRatioTooNarrow(
      limits.videoMinAspectRatio,
      aspectRatio,
    );
  }
  if (
    limits.videoMaxAspectRatio != null &&
    aspectRatio > limits.videoMaxAspectRatio
  ) {
    return messages.videoAspectRatioTooWide(
      limits.videoMaxAspectRatio,
      aspectRatio,
    );
  }
  if (
    limits.videoMaxPixels == null &&
    limits.videoMaxWidth != null &&
    limits.videoMaxHeight != null &&
    (width > limits.videoMaxWidth || height > limits.videoMaxHeight)
  ) {
    return messages.videoMaxResolution(
      Math.max(limits.videoMaxWidth, limits.videoMaxHeight),
    );
  }
  return null;
}

function validateImageGeometry(width, height, limits, messages) {
  if (!(width > 0 && height > 0)) return null;
  if (limits.imageMinWidth != null && width < limits.imageMinWidth) {
    return messages.imageWidthTooSmall(limits.imageMinWidth, width);
  }
  if (limits.imageMaxWidth != null && width > limits.imageMaxWidth) {
    return messages.imageWidthTooLarge(limits.imageMaxWidth, width);
  }
  if (limits.imageMinHeight != null && height < limits.imageMinHeight) {
    return messages.imageHeightTooSmall(limits.imageMinHeight, height);
  }
  if (limits.imageMaxHeight != null && height > limits.imageMaxHeight) {
    return messages.imageHeightTooLarge(limits.imageMaxHeight, height);
  }
  const minDimension = Math.min(width, height);
  const maxDimension = Math.max(width, height);
  const minRes = limits.imageMinResolution;
  const maxRes = limits.imageMaxResolution;
  if (
    typeof minRes === "number" &&
    typeof maxRes === "number" &&
    (minDimension < minRes || maxDimension > maxRes)
  ) {
    return messages.imageResolutionRange(minRes, maxRes);
  }
  const aspectRatio = width / height;
  if (
    limits.imageMinAspectRatio != null &&
    aspectRatio < limits.imageMinAspectRatio
  ) {
    return messages.imageAspectRatioTooNarrow(
      limits.imageMinAspectRatio,
      aspectRatio,
    );
  }
  if (
    limits.imageMaxAspectRatio != null &&
    aspectRatio > limits.imageMaxAspectRatio
  ) {
    return messages.imageAspectRatioTooWide(
      limits.imageMaxAspectRatio,
      aspectRatio,
    );
  }
  return null;
}

function nearlySameAspect(a, b, tolerance = 0.02) {
  if (!(a > 0 && b > 0)) return true;
  return Math.abs(Math.log(a / b)) <= tolerance;
}

function validateSameAspectRatio(width, height, currentItems, limits, messages) {
  if (!limits.requireSameAspectRatio || !(width > 0 && height > 0)) return null;
  const nextRatio = width / height;
  for (const item of currentItems || []) {
    if (item.kind !== "image") continue;
    if (!(item.width > 0 && item.height > 0)) continue;
    const existing = item.width / item.height;
    if (!nearlySameAspect(existing, nextRatio)) {
      return messages.imageAspectRatioMismatch();
    }
  }
  return null;
}

function validateExtension(fileName, kind, limits, messages) {
  const allowed =
    kind === "image"
      ? limits.allowedImageExtensions
      : kind === "video"
        ? limits.allowedVideoExtensions
        : limits.allowedAudioExtensions;
  if (!Array.isArray(allowed) || !allowed.length) return null;
  const ext = getFileExtension(fileName);
  const normalized = allowed.map((item) =>
    String(item).toLowerCase().startsWith(".")
      ? String(item).toLowerCase()
      : `.${String(item).toLowerCase()}`,
  );
  if (!ext || normalized.includes(ext)) return null;
  if (/^\.[a-z0-9]{2,5}$/.test(ext)) {
    return messages.invalidFormat(formatExtensionList(normalized));
  }
  return null;
}

function validateCanAdd(kind, items, limits, messages) {
  if (items.length >= limits.maxTotal) {
    return messages.totalUploadsExceeded(limits.maxTotal);
  }
  const count = items.filter((item) => item.kind === kind).length;
  if (kind === "image") {
    if (!limits.allowsImages) return messages.mediaTypeNotSupported("image");
    if (count >= limits.maxImages) return messages.imagesExceeded(limits.maxImages);
  } else if (kind === "video") {
    if (!limits.allowsVideos) return messages.mediaTypeNotSupported("video");
    if (count >= limits.maxVideos) return messages.videosExceeded(limits.maxVideos);
  } else if (kind === "audio") {
    if (!limits.allowsAudios) return messages.mediaTypeNotSupported("audio");
    if (count >= limits.maxAudios) return messages.audiosExceeded(limits.maxAudios);
  }
  return null;
}

/**
 * @returns {Promise<{ error?: string, durationSeconds?: number, width?: number, height?: number }>}
 */
export async function validateCreationMediaFile({
  file,
  kind,
  currentItems,
  limits,
}) {
  const messages = validationMessages();
  if (!limits) {
    return { error: messages.mediaTypeNotSupported(kind) };
  }

  const formatError = validateExtension(file.name, kind, limits, messages);
  if (formatError) return { error: formatError };

  const addError = validateCanAdd(kind, currentItems, limits, messages);
  if (addError) return { error: addError };

  if (
    limits.maxTotalFileSizeBytes != null &&
    knownTotalFileSize(currentItems) + file.size > limits.maxTotalFileSizeBytes
  ) {
    return {
      error: messages.totalFileSize(bytesToMbLabel(limits.maxTotalFileSizeBytes)),
    };
  }

  if (kind === "image") {
    if (
      limits.imageMaxFileSizeBytes != null &&
      file.size > limits.imageMaxFileSizeBytes
    ) {
      return {
        error: messages.imageFileSize(
          bytesToMbLabel(limits.imageMaxFileSizeBytes),
        ),
      };
    }
    const hasGeometry = [
      limits.imageMinWidth, limits.imageMaxWidth,
      limits.imageMinHeight, limits.imageMaxHeight,
      limits.imageMinResolution, limits.imageMaxResolution,
      limits.imageMinAspectRatio, limits.imageMaxAspectRatio,
    ].some((value) => value != null);
    if (!hasGeometry && !limits.requireSameAspectRatio) return {};
    if (!hasImageHeader(file)) return {};
    try {
      const { width, height } = await getImageDimensions(file);
      const geometryError = validateImageGeometry(width, height, limits, messages);
      if (geometryError) return { error: geometryError };
      const aspectError = validateSameAspectRatio(
        width,
        height,
        currentItems,
        limits,
        messages,
      );
      if (aspectError) return { error: aspectError };
      return { width, height };
    } catch {
      return { error: messages.failedToReadFile() };
    }
  }

  if (kind === "video") {
    if (
      limits.videoMaxFileSizeBytes != null &&
      file.size > limits.videoMaxFileSizeBytes
    ) {
      return {
        error: messages.videoFileSize(
          bytesToMbLabel(limits.videoMaxFileSizeBytes),
        ),
      };
    }
    let meta;
    try {
      meta = await getVideoMetadata(file);
    } catch {
      return { error: messages.videoDurationUnknown() };
    }
    const { duration, width, height } = meta;
    if (!(typeof duration === "number" && Number.isFinite(duration) && duration > 0)) {
      return { error: messages.videoDurationUnknown() };
    }
    const minSec = optionalPositive(limits.videoMinDurationSec);
    const maxSec = optionalPositive(limits.videoMaxDurationSec);
    const maxTotalSec = optionalPositive(limits.videoMaxTotalDurationSec);
    const formatBound = (value) =>
      Number.isInteger(value) ? String(value) : String(Number(value.toFixed(1)));
    if (minSec != null && duration < minSec) {
      return {
        error:
          maxSec != null
            ? messages.videoDurationRange(formatBound(minSec), formatBound(maxSec))
            : messages.videoMinDuration(formatBound(minSec)),
      };
    }
    if (maxSec != null && duration > maxSec) {
      return {
        error:
          minSec != null
            ? messages.videoDurationRange(formatBound(minSec), formatBound(maxSec))
            : messages.videoMaxDuration(formatBound(maxSec)),
      };
    }
    if (
      maxTotalSec != null &&
      knownDurationTotal(currentItems, "video") + duration > maxTotalSec
    ) {
      return { error: messages.videoTotalDuration(maxTotalSec) };
    }
    const geometryError = validateVideoGeometry(width, height, limits, messages);
    if (geometryError) return { error: geometryError };
    return { durationSeconds: duration, width, height };
  }

  if (kind === "audio") {
    if (
      limits.audioMaxFileSizeBytes != null &&
      file.size > limits.audioMaxFileSizeBytes
    ) {
      return {
        error: messages.audioFileSize(
          bytesToMbLabel(limits.audioMaxFileSizeBytes),
        ),
      };
    }
    let duration;
    try {
      duration = await getAudioDuration(file);
    } catch {
      return { error: messages.audioDurationUnknown() };
    }
    if (!(typeof duration === "number" && Number.isFinite(duration) && duration > 0)) {
      return { error: messages.audioDurationUnknown() };
    }
    const minSec = optionalPositive(limits.audioMinDurationSec);
    const maxSec = optionalPositive(limits.audioMaxDurationSec);
    const maxTotalSec = optionalPositive(limits.audioMaxTotalDurationSec);
    if (minSec != null && duration < minSec) {
      return { error: messages.audioMinDuration(minSec) };
    }
    if (maxSec != null && duration > maxSec) {
      return { error: messages.audioMaxDuration(maxSec) };
    }
    if (
      maxTotalSec != null &&
      knownDurationTotal(currentItems, "audio") + duration > maxTotalSec
    ) {
      return { error: messages.audioTotalDuration(maxTotalSec) };
    }
    return { durationSeconds: duration };
  }

  return { error: messages.mediaTypeNotSupported(kind) };
}
