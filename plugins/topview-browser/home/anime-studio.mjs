// Anime Studio on the homepage. The panel itself is the MCP gateway's (anime-studio-panel.mjs, see
// scripts/sync-anime-studio.mjs); this gives it the homepage's models, styles, uploads and way into the chat.
import { isCatalogPending, loadCreationModels } from "./creation-models.mjs";
import { getCreationMediaFiles } from "./creation-media.mjs";
import { getCreationPromptText } from "./creation-mention.mjs";
import { localizeHomeError } from "./errors.mjs";
import { language, localeReady, t } from "./locale.mjs";
import { animeStyles } from "./public-library.mjs";
import { toast } from "./toast.mjs";

const positive = (value) => (Number(value) > 0 ? Number(value) : 0);

/** The rows the panel asks topview_get_card_models for, out of the homepage's own model list. */
export function cardModels(models, { taskType, model: wanted, images = 0 }) {
  const rows = new Map();
  for (const { id, displayName: name, providerId: maker, sourceBuckets = [], capabilities = {} } of models) {
    const { ratios = [], durations = [], inputImageMode, hybridUploadsRef: mixed, maxReferenceImageCount } = capabilities;
    const duration = durations.map((value) => positive(parseInt(value, 10))).filter(Boolean);
    const maxImages = positive(mixed?.images ? mixed.maxImages : inputImageMode === "multiImage" && maxReferenceImageCount);
    const frames = sourceBuckets.includes("imageToVideo") ? { singleImage: 1, startEndFrame: 2 }[inputImageMode] || 0 : 0;
    const takes = { text_to_video: sourceBuckets.includes("textToVideo") ? 1 : 0, image_to_video: Math.max(frames, maxImages), omni_reference: maxImages }[taskType];
    if (!duration.length || !takes || images > takes || (wanted && wanted !== name) || rows.has(name)) continue;
    rows.set(name, { name, id, maker, options: { duration, aspectRatio: ratios }, endFrame: frames === 2,
      ...(taskType === "omni_reference" && { referenceRules: { maxImages } }) });
  }
  return [...rows.values()];
}

/** The panel's tools, answered by the homepage. */
export function createTools({ listModels, listStyles }) {
  return async (name, { req }) => {
    if (name === "topview_get_card_models") return { models: cardModels(await listModels(), req) };
    if (name !== "topview_list_creative_presets") throw new Error("Unknown tool " + name);
    const presets = await listStyles(req.language || language);
    // Without its descriptions the list is taken as is; one style is asked for by its id.
    return { presets: req.search ? presets.filter(({ presetId }) => presetId === req.search) : presets.map(({ prompt, ...style }) => style) };
  };
}

/** Pictures travel as files of the message, in the order the text names them, instead of by their ids. */
export function createChannel(service) {
  const uploads = new WeakMap(), named = new Map();
  function storeFile(file, key, progress) {
    const upload = uploads.get(file) || { id: "picture-" + (named.size + 1), watchers: new Set() };
    upload.watchers.add(progress);
    if (!upload.done) {
      uploads.set(file, upload);
      named.set(upload.id, file);
      upload.done = (async () => service().prepareReference(file, (percent) => upload.watchers.forEach((watch) => watch(percent / 100))))();
      upload.done.catch(() => uploads.delete(file)); // The next try uploads again.
    }
    return upload.done.then(() => upload.id);
  }
  function message(text) {
    const files = [];
    const prompt = text.replace(/ fileId=(picture-\d+) storageKey=\1$/gm, (line, id) => {
      if (!named.has(id)) return line;
      files.push(named.get(id));
      return " name=" + named.get(id).name;
    });
    return { prompt, files };
  }
  return { storeFile, message };
}

const node = (tag, className, text) => Object.assign(document.createElement(tag), className ? { className } : {}, text === undefined ? {} : { textContent: text });

function drawRatio(frame, value, size) {
  const [width, height] = value.split(":").map(Number), known = width > 0 && height > 0, long = Math.max(width, height);
  frame.style.width = Math.max(5, Math.round(known ? (size * width) / long : size * 0.86)) + "px";
  frame.style.height = Math.max(5, Math.round(known ? (size * height) / long : size * 0.86)) + "px";
  frame.toggleAttribute("data-auto", !known);
  return frame;
}
function ratioMark(value) {
  const mark = node("span", "ph-ratio-mark");
  mark.append(drawRatio(node("span", "ph-ratio"), value, 16));
  return mark;
}
function showSent(button) {
  button.setAttribute("data-sent", "");
  setTimeout(() => button.removeAttribute("data-sent"), 1800);
}

if (typeof document !== "undefined") {
  await localeReady;
  const service = () => window.topviewHomeServices;
  const entry = document.querySelector("#anime-studio-open"), composer = document.querySelector("#creation-box");
  const channel = createChannel(service);

  async function sendTask(text) {
    if (typeof service()?.sendCreation !== "function") {
      toast(t("composer.openFromSidebar"));
      return false;
    }
    try {
      await service().sendCreation(channel.message(text));
      return true;
    } catch (error) {
      toast(localizeHomeError(error, { fallback: "composer.addFailed", scope: "compose-draft" }));
      return false;
    }
  }
  // The homepage reads the models as it starts.
  async function listModels() {
    const models = await loadCreationModels("video");
    if (models.length || !isCatalogPending()) return models;
    await new Promise((done) => composer.addEventListener("creation-models-status", done, { once: true }));
    return loadCreationModels("video");
  }

  let loading;
  const load = () => (loading ??= Promise.all([import("./anime-studio-panel.mjs"), import("./option-picker.mjs")]).then(([panel, picker]) => {
    const studio = panel.default({ el: node, language: () => language, callTool: createTools({ listModels, listStyles: animeStyles }), storeFile: channel.storeFile,
      readFile: async () => {}, sendTask, showSent, showNotice: toast, optionPicker: picker.default, ratioMark, drawRatio, title: () => t("studios.entryAnime"),
      uploadMessage: (error) => localizeHomeError(error, { fallback: "errors.uploadFailed", scope: "anime-upload" }) });
    window.addEventListener("topview:messages-upgraded", studio.localize);
    // Back on the homepage, where the user left it.
    document.querySelector(".as-back").addEventListener("click", () => {
      scrollTo(0, left);
      entry.focus({ preventScroll: true });
    });
    return studio;
  }).catch((error) => {
    loading = undefined;
    throw error;
  }));
  let left = 0;

  entry.addEventListener("pointerenter", () => load().catch(() => {}), { once: true });
  entry.onclick = async () => {
    try {
      if (typeof service()?.openWebsiteStudio === "function") return await service().openWebsiteStudio("anime");
      const studio = await load();
      left = scrollY;
      // Words that speak of attached files make no sense without them.
      studio.open({ prompt: getCreationMediaFiles(composer).length ? "" : getCreationPromptText(composer), focus: true });
      scrollTo(0, 0);
    } catch (error) {
      toast(localizeHomeError(error, { scope: "anime-open" }));
    }
  };
}
