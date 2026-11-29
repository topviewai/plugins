export const tools = {
  text_to_image: "Text to image",
  image_edit: "Edit an image",
  text_to_video: "Text to video",
  image_to_video: "Image to video",
};

export function pageItems(page) {
  return [page?.records, page?.data, page?.list].find(Array.isArray) || [];
}

export function httpsUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password
      ? url.href
      : "";
  } catch {
    return "";
  }
}

export function outputs(task) {
  const result = task.result || {};
  const taskId = task.boardTaskId || task.taskId;
  if (!taskId) return [];
  if (Array.isArray(result.galleryOutputs)) {
    const prefix = taskId + ".out.";
    return result.galleryOutputs
      .filter(
        (slot) =>
          typeof slot.boardOutputId === "string" &&
          slot.boardOutputId.startsWith(prefix) &&
          /^(0|[1-9][0-9]*)$/.test(slot.boardOutputId.slice(prefix.length)),
      )
      .map((slot) => {
        const url = httpsUrl(slot.url);
        return {
          boardOutputId: slot.boardOutputId,
          kind: slot.mediaType,
          url,
          thumbnail: slot.mediaType === "image" ? url : "",
        };
      })
      .filter((output) => output.url);
  }
  const slots = [
    ["originImage", "image"],
    ["originVideo", "video"],
    ["originAudio", "audio"],
    ["bgRemovedImage", "image"],
  ].filter(([key]) => result[key]?.url || result[key]?.filePath);
  return slots
    .map(([key, kind], index) => {
      const media = result[key];
      const url = httpsUrl(media.url);
      const thumbnail =
        httpsUrl(result.compressedImage?.url || media.coverUrl) ||
        (kind === "image" ? url : "");
      return { boardOutputId: taskId + ".out." + index, kind, url, thumbnail };
    })
    .filter((output) => output.url);
}

export function referenceLimit(model) {
  if (model?.inputImageMode === "startEndFrame") return 2;
  if (model?.inputImageMode === "singleImage") return 1;
  return Math.min(8, Number(model?.maxInputImageCount) || 8);
}

export function quoteRequest(taskType, model, prompt, values, references) {
  if (!model || !prompt.trim())
    throw new Error("Choose a model and enter a prompt.");
  const args = {
    taskType,
    model: model.submitModel,
    prompt: prompt.trim(),
    count: Number(values.count || 1),
  };
  for (const field of ["aspectRatio", "resolution", "duration", "quality"]) {
    const value = values[field];
    if (value === undefined || value === "") continue;
    args[field] = field === "duration" ? Number(value) : String(value);
  }
  if (taskType.endsWith("video") && /^\d+$/.test(args.resolution))
    args.resolution += "p";
  if (["image_edit", "image_to_video"].includes(taskType)) {
    if (!references.length)
      throw new Error("Select a reference image from this Board.");
    const limit = referenceLimit(model);
    if (limit && references.length > limit)
      throw new Error(
        "This model accepts up to " + limit + " reference images.",
      );
    args.inputImages = references.map(({ boardOutputId }) => ({
      boardOutputId,
    }));
    if (
      taskType === "image_to_video" &&
      model.inputImageMode === "startEndFrame"
    )
      args.imageMode = "startEndFrame";
  }
  return args;
}

export function creationOutcome(result) {
  if (!result.creationId) {
    if (result.reason === "QUOTE_CHANGED")
      return {
        submitted: false,
        message: "Price changed. Review a fresh quote before generating.",
      };
    if (result.reason === "INSUFFICIENT_CREDITS" || result.canSubmit === false)
      return {
        submitted: false,
        message: "Insufficient credits. Your form is saved.",
      };
    return {
      submitted: false,
      message: "Submission unconfirmed. Check your tasks before retrying.",
    };
  }
  const active = ["pending", "running", "submitting", "submitted"].includes(
    result.state,
  );
  return {
    submitted: true,
    active,
    message:
      {
        success: "Generation completed.",
        failed: "Generation failed.",
        partial_success: "Some outputs failed.",
        needs_reconciliation:
          "Submission unconfirmed. Check this receipt for updates.",
        quote_changed: "Price changed. Review a fresh quote before generating.",
      }[result.state] || "Generation submitted.",
  };
}

export function originalForm(task, request) {
  if (Object.hasOwn(tools, request?.taskType)) return request;
  const params = task.parameters || {};
  const type = String(task.toolType || params.type || "")
    .replace(/[-_]/g, "")
    .toLowerCase();
  const taskType = {
    texttoimage: "text_to_image",
    text2image: "text_to_image",
    imageedit: "image_edit",
    imagetoimage: "image_edit",
    texttovideo: "text_to_video",
    text2video: "text_to_video",
    imagetovideo: "image_to_video",
    image2video: "image_to_video",
  }[type];
  if (!taskType) return null;
  return {
    taskType,
    model: params.modelName || params.modelId || params.mode || params.model,
    prompt: params.prompt || params.positivePrompt || "",
    quality: params.quality,
    duration: params.duration,
    resolution: params.resolution,
    aspectRatio: params.aspectRatio || params.ratio,
    count: params.imageCount || params.generatingCount || 1,
    inputImages: params.inputImages || [],
  };
}
