import { toast } from "./toast.mjs";
import { t } from "./locale.mjs";
import { localizeHomeError } from "./errors.mjs";

/** Codex Home hero Board/Canvas/Drama may ask Codex to open only these pages. */
export const CODEX_BROWSER_STUDIO_URLS = Object.freeze({
  board: "https://www.topview.ai/board",
  canvas: "https://www.topview.ai/canvas",
  drama: "https://www.topview.ai/drama-studio",
});

/** Fixed send:true payloads. Host and Gateway must keep the same three strings. */
export function codexBrowserOpenPrompt(kind) {
  const url = CODEX_BROWSER_STUDIO_URLS[kind];
  if (!url) return null;
  return `@Browser 打开 ${url}`;
}

let pending = false;

export function isCodexBrowserOpenPending() {
  return pending;
}

/**
 * Ask the host to send the allowlisted Codex Browser request for one hero entry.
 * Does not compose a draft, open an external link, or create a project.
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
  try {
    await services.openStudioInCodexBrowser(kind);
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
