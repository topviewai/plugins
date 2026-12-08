import { toast } from "./toast.mjs";
import { t } from "./locale.mjs";
import { localizeHomeError } from "./errors.mjs";

/** Codex Home hero Board/Canvas/Drama/Avatar may ask Codex to open only these pages. */
export const CODEX_BROWSER_STUDIO_URLS = Object.freeze({
  board: "https://www.topview.ai/board",
  canvas: "https://www.topview.ai/canvas",
  drama: "https://www.topview.ai/drama-studio",
  avatar: "https://www.topview.ai/ai-avatar",
});

/** Prefix for the serialized snapshot forwarded to Gateway as a second text block. */
export const OPEN_CONTEXT_PREFIX = "topview-open-context/v1\n";

function sanitizeOpenName(value, limit = 80) {
  if (typeof value !== "string") return "";
  const text = value.replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim();
  return text.length > limit ? text.slice(0, limit).trim() : text;
}

function sanitizeOpenId(value) {
  if (typeof value !== "string") return "";
  const id = value.trim();
  return /^[a-zA-Z0-9_-]{1,128}$/.test(id) ? id : "";
}

/** The only Board tool-type the Avatar entry may open. */
export const AVATAR_BOARD_TOOL_TYPE = "ai-avatar";

export function avatarBoardToolPath(boardId) {
  const id = sanitizeOpenId(boardId);
  return id ? `/board/${id}?tool-type=${AVATAR_BOARD_TOOL_TYPE}` : "";
}

function boardUpdatedAt(value) {
  if (typeof value === "number" && Number.isFinite(value) && value > 0) return value;
  if (typeof value !== "string" || !value.trim()) return 0;
  const iso = value.trim().replace(" ", "T");
  return Date.parse(/(?:Z|[+-]\d{2}:?\d{2})$/i.test(iso) ? iso : `${iso}Z`) || 0;
}

/** Pick the current/recent Board from a list response already used by Home projects. */
export function preferredBoardIdFromList(page) {
  const boards = page?.data || page?.records || page?.list;
  if (!Array.isArray(boards)) return "";
  const items = boards.flatMap((board) => {
    const boardId = sanitizeOpenId(board?.boardId);
    return boardId ? [{ boardId, updatedAt: boardUpdatedAt(board.gmtModify ?? board.updatedAt) }] : [];
  });
  if (!items.length) return "";
  if (items.length === 1) return items[0].boardId;
  const dated = items.filter((item) => item.updatedAt > 0);
  if (dated.length) {
    dated.sort((a, b) => b.updatedAt - a.updatedAt || a.boardId.localeCompare(b.boardId));
    return dated[0].boardId;
  }
  return items[0].boardId;
}

/** Current Board intent, then last resume, then the most recently modified listed Board. */
export async function resolvePreferredBoardId(services) {
  if (!services || typeof services !== "object") return "";
  const fromIntent = sanitizeOpenId(services.getBoardIntent?.()?.boardId);
  if (fromIntent) return fromIntent;
  if (typeof services.boardCall !== "function") return "";
  try {
    const resume = await services.boardCall("resume", {});
    const fromResume = sanitizeOpenId(resume?.boardId);
    if (fromResume) return fromResume;
  } catch {
    // Website hosts only expose list; a missing resume action is not a failure.
  }
  try {
    return preferredBoardIdFromList(await services.boardCall("list", { pageNo: 1 }));
  } catch {
    return "";
  }
}

/** Visible short prompt for a hero studio entry. Host/Gateway still transport the allowlisted URL. */
export function codexBrowserOpenPrompt(kind) {
  if (!Object.hasOwn(CODEX_BROWSER_STUDIO_URLS, kind)) return null;
  return t(`composer.openContext.visitStudio.${kind}`);
}

export function visitProjectPrompt(name) {
  const trimmed = sanitizeOpenName(name, 80);
  if (!trimmed) return t("composer.openContext.visitUnnamedProject");
  return t("composer.openContext.visitNamedProject", { name: trimmed });
}

export function serializeOpenContext(snapshot) {
  if (!snapshot || typeof snapshot !== "object") return "";
  return OPEN_CONTEXT_PREFIX + JSON.stringify(snapshot);
}

export function buildStudioOpenContext(kind, list) {
  const url = CODEX_BROWSER_STUDIO_URLS[kind];
  if (!url) return null;
  const snapshot = list && typeof list === "object" && !Array.isArray(list) ? list : { state: "not-loaded" };
  return { version: 1, target: "studio", url, list: snapshot };
}

export function buildProjectOpenContext(project = {}) {
  const kind = project.kind === "board" || project.kind === "canvas" || project.kind === "drama" ? project.kind : null;
  if (!kind) return null;
  const name = project.nameMissing ? "" : sanitizeOpenName(project.name, 200);
  const status = sanitizeOpenName(project.status, 200);
  const payload = {
    type: kind,
    name: name || null,
    updatedAt: project.updatedAt || null,
    status: status || null,
  };
  if (kind === "board") {
    const boardId = sanitizeOpenId(project.boardId);
    if (boardId) payload.boardId = boardId;
  } else if (kind === "canvas") {
    const canvasId = sanitizeOpenId(project.canvasId);
    if (canvasId) payload.canvasId = canvasId;
  } else {
    const projectId = sanitizeOpenId(project.projectId || project.dramaId);
    if (projectId) payload.projectId = projectId;
    if (project.studioVersion === 1 || project.studioVersion === 2) payload.studioVersion = project.studioVersion;
  }
  return {
    version: 1,
    target: "project",
    ...(typeof project.url === "string" && project.url ? { url: project.url } : {}),
    project: payload,
  };
}

export function readStudioListSnapshot(kind, hooks = {}) {
  const reader = hooks.listSnapshot || (typeof globalThis.TopviewHomeProjects?.getStudioListSnapshot === "function"
    ? globalThis.TopviewHomeProjects.getStudioListSnapshot
    : null);
  if (typeof reader !== "function") return { state: "not-loaded" };
  const snapshot = reader(kind);
  return snapshot && typeof snapshot === "object" && !Array.isArray(snapshot) ? snapshot : { state: "not-loaded" };
}

let pending = false;

export function isCodexBrowserOpenPending() {
  return pending;
}

/**
 * Ask the host to send the allowlisted Codex Browser request for one hero entry.
 * Does not compose a draft, open an external link, or create a project.
 * The second argument to the host method is an optional list snapshot; older hosts ignore it.
 */
export async function requestOpenStudioInCodexBrowser(kind, element, hooks = {}) {
  const notify = hooks.notify || toast;
  const services = hooks.services || (typeof window !== "undefined" ? window.topviewHomeServices : undefined);
  if (!codexBrowserOpenPrompt(kind)) {
    notify(t("errors.codexBrowserUnavailable"));
    return false;
  }
  if (pending) return false;
  if (typeof services?.openStudioInCodexBrowser !== "function") {
    notify(t("errors.codexBrowserUnavailable"));
    return false;
  }
  pending = true;
  const control = element && typeof element === "object" ? element : null;
  if (control) control.disabled = true;
  const snapshot = hooks.snapshot || buildStudioOpenContext(kind, readStudioListSnapshot(kind, hooks));
  try {
    await services.openStudioInCodexBrowser(kind, snapshot);
    notify(t("composer.codexBrowserRequestSent"));
    return true;
  } catch (error) {
    notify(
      localizeHomeError(error, {
        fallback: "errors.codexBrowserFailed",
        scope: "codex-browser",
      }),
    );
    return false;
  } finally {
    pending = false;
    if (control) control.disabled = false;
  }
}


/**
 * Open a Board project the way Home 2.0 does: Codex built-in browser first,
 * then the plugin Board tab or website studio. Returns false when the host
 * has none of those helpers so callers can decide; never mounts the
 * in-widget Board workspace or #bw-asset-dialog.
 */
export async function openBoardProjectInHost(host, boardId, options = {}) {
  if (typeof boardId !== "string") return false;
  const id = boardId.trim();
  if (!id) return false;
  const toolType = options?.toolType === AVATAR_BOARD_TOOL_TYPE ? AVATAR_BOARD_TOOL_TYPE : undefined;
  if (
    host?.canOpenProjectInCodexBrowser?.() === true &&
    typeof host.openProjectInCodexBrowser === "function"
  ) {
    const args = ["board", id, buildProjectOpenContext({ kind: "board", boardId: id })];
    if (toolType) args.push({ toolType });
    await host.openProjectInCodexBrowser(...args);
    return true;
  }
  if (!toolType && typeof host?.openPluginBoard === "function") {
    await host.openPluginBoard(id);
    return true;
  }
  if (typeof host?.openWebsiteStudio === "function") {
    if (toolType) await host.openWebsiteStudio("board", id, { toolType });
    else await host.openWebsiteStudio("board", id);
    return true;
  }
  return false;
}

/**
 * Open the signed-in AI Avatar Board tool when a Board id is available,
 * otherwise fall back to the /ai-avatar landing page.
 */
export async function requestOpenAvatarStudio(element, hooks = {}) {
  const notify = hooks.notify || toast;
  const services = hooks.services || (typeof window !== "undefined" ? window.topviewHomeServices : undefined);
  if (pending) return false;
  const hintedBoardId = sanitizeOpenId(hooks.boardId) || sanitizeOpenId(services?.getBoardIntent?.()?.boardId);
  const canListBoards = typeof services?.boardCall === "function";
  if (!hintedBoardId && !canListBoards) {
    if (typeof services?.openStudioInCodexBrowser !== "function" && typeof services?.openWebsiteStudio === "function") {
      await services.openWebsiteStudio("avatar");
      return true;
    }
    return requestOpenStudioInCodexBrowser("avatar", element, hooks);
  }
  pending = true;
  const control = element && typeof element === "object" ? element : null;
  if (control) control.disabled = true;
  try {
    const boardId = hintedBoardId || await resolvePreferredBoardId(services);
    if (boardId && await openBoardProjectInHost(services, boardId, { toolType: AVATAR_BOARD_TOOL_TYPE })) {
      if (services?.canOpenProjectInCodexBrowser?.() === true) {
        notify(t("composer.codexBrowserRequestSent"));
      }
      return true;
    }
    if (typeof services?.openStudioInCodexBrowser !== "function" && typeof services?.openWebsiteStudio === "function") {
      await services.openWebsiteStudio("avatar");
      return true;
    }
    if (typeof services?.openStudioInCodexBrowser !== "function") {
      notify(t("errors.codexBrowserUnavailable"));
      return false;
    }
    const snapshot = hooks.snapshot || buildStudioOpenContext("avatar", readStudioListSnapshot("avatar", hooks));
    await services.openStudioInCodexBrowser("avatar", snapshot);
    notify(t("composer.codexBrowserRequestSent"));
    return true;
  } catch (error) {
    notify(
      localizeHomeError(error, {
        fallback: "errors.codexBrowserFailed",
        scope: "codex-browser",
      }),
    );
    return false;
  } finally {
    pending = false;
    if (control) control.disabled = false;
  }
}
