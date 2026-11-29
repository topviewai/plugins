/**
 * Image / Video creation panel prefs — in-memory is the source of truth for the
 * session (MCP App iframes must not rely on localStorage for core state).
 * Optional localStorage mirror is best-effort only and never required to work.
 */

const STORAGE_KEY = "topview.plugin.home.creation-settings.v1";

const EMPTY = Object.freeze({
  lastMode: "image",
  image: null,
  video: null,
});

function safeParse(raw) {
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return { ...EMPTY };
    return {
      lastMode: parsed.lastMode === "video" ? "video" : "image",
      image:
        parsed.image && typeof parsed.image === "object" ? parsed.image : null,
      video:
        parsed.video && typeof parsed.video === "object" ? parsed.video : null,
    };
  } catch {
    return { ...EMPTY };
  }
}

function optionalDiskRead() {
  if (typeof localStorage === "undefined") return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return safeParse(raw);
  } catch {
    return null;
  }
}

function optionalDiskWrite(store) {
  if (typeof localStorage === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    /* quota / private / iframe — ignore; memory still holds state */
  }
}

/** Session memory — primary store; hydrated once from optional disk. */
let memoryStore = (() => {
  const disk = optionalDiskRead();
  return disk
    ? { lastMode: disk.lastMode, image: disk.image, video: disk.video }
    : { ...EMPTY };
})();

export function readCreationSettingsStore() {
  return {
    lastMode: memoryStore.lastMode,
    image: memoryStore.image,
    video: memoryStore.video,
  };
}

export function readLastCreationMode() {
  return readCreationSettingsStore().lastMode === "video" ? "video" : "image";
}

export function readSavedModeSettings(mode) {
  const store = readCreationSettingsStore();
  return mode === "video" ? store.video : store.image;
}

/** Snapshot of user-facing params for one mode bucket. */
export function snapshotCreationSettings(state) {
  if (!state) return null;
  return {
    modelId: String(state.modelId || ""),
    videoToolTab: String(state.videoToolTab || ""),
    ratio: String(state.ratio || ""),
    resolution: String(state.resolution || ""),
    duration: String(state.duration || ""),
    draftMode: Boolean(state.draftMode),
    seedanceTaskType: String(state.seedanceTaskType || "edit"),
    quantity: Number(state.quantity) || 1,
  };
}

export function writeCreationSettings(mode, snapshot) {
  if (!snapshot) return;
  const bucket = mode === "video" ? "video" : "image";
  memoryStore = {
    lastMode: bucket,
    image:
      bucket === "image"
        ? { ...snapshot, savedAt: Date.now() }
        : memoryStore.image,
    video:
      bucket === "video"
        ? { ...snapshot, savedAt: Date.now() }
        : memoryStore.video,
  };
  optionalDiskWrite(memoryStore);
}
