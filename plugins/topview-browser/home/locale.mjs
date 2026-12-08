import { languageOptions } from "./language-options.mjs";

/**
 * UI copy uses semantic keys (TransModule.PluginHome shape).
 *
 * Canvas-style locale pipeline (see topview-canvas packages/widget/src/locale):
 * - Bundle dictionaries under ./messages/<lang>.json (English always available as fallback)
 * - First paint always uses bundled dictionaries (never waits on the host)
 * - Host getMessages still wins when it arrives; markup is re-localized in the background
 * - Markup carries English defaults via data-i18n / data-i18n-attrs
 */
const preferenceKey = "topview.plugin-home.locale";
const supported = new Map(languageOptions.map(({ value }) => [value.toLowerCase(), value]));
const browser = typeof document !== "undefined";
const MESSAGES_TIMEOUT_MS = 8000;
const bundledCache = new Map();
let messages = {};
let fallback = {};
/** In-memory manual locale — primary session store (not localStorage-only). */
let memoryPreference = null;
export let language = "en";

export function normalizeLanguage(value) {
  if (typeof value !== "string") return null;
  const tag = value.trim().replaceAll("_", "-").toLowerCase();
  if (supported.has(tag)) return supported.get(tag);
  const base = tag.split("-")[0];
  if (tag === "tw" || /^zh-(?:hant|hk|mo|tw)(?:-|$)/.test(tag)) return "zh-TW";
  if (base === "zh") return "zh-CN";
  if (base === "no" || base === "nn") return "nb";
  return supported.get(base) || null;
}

/** Optional disk mirror only — never the sole source of truth. */
function optionalDiskPreference() {
  try {
    return normalizeLanguage(localStorage.getItem(preferenceKey));
  } catch {
    return null;
  }
}

function optionalDiskWritePreference(value) {
  try {
    if (value) localStorage.setItem(preferenceKey, value);
    else localStorage.removeItem(preferenceKey);
  } catch {
    /* iframe / private mode */
  }
}

/**
 * Manual locale preference: URL `choice` → memory → optional localStorage.
 * Host Follow Agent clears manual choice (empty value).
 */
function preference() {
  if (typeof location !== "undefined") {
    try {
      const fromUrl = normalizeLanguage(new URL(location.href).searchParams.get("choice"));
      if (fromUrl) return fromUrl;
    } catch {
      /* ignore */
    }
  }
  if (memoryPreference) return memoryPreference;
  return optionalDiskPreference();
}

function setPreference(value) {
  memoryPreference = value ? normalizeLanguage(value) : null;
  optionalDiskWritePreference(memoryPreference);
}

function lookup(dictionary, key) {
  const value = key.split(".").reduce(
    (node, part) => (node && typeof node === "object" ? node[part] : undefined), dictionary);
  return typeof value === "string" ? value : undefined;
}

export function t(key, values = {}) {
  if (typeof key !== "string") return key;
  const text = lookup(messages, key) ?? lookup(fallback, key) ?? key;
  return text.replace(/\{\{(\w+)\}\}/g, (match, slot) => (values[slot] === undefined ? match : String(values[slot])));
}

/** True when the key resolves to copy (in the selected language or the English fallback). */
export function hasMessage(key) {
  return typeof key === "string" && (lookup(messages, key) ?? lookup(fallback, key)) !== undefined;
}

export function translateScene(scene) {
  const copy = { ...scene };
  for (const key of ["name", "desc", "prompt", "reply", "hint"]) {
    if (typeof copy[key] === "string") copy[key] = t(copy[key]);
  }
  return copy;
}

const isDictionary = (value) => Boolean(value) && typeof value === "object" && !Array.isArray(value);

/** Overlay host strings onto bundled dictionaries without dropping missing keys. */
function deepMerge(base, overlay) {
  if (!isDictionary(base)) return isDictionary(overlay) ? { ...overlay } : {};
  if (!isDictionary(overlay)) return { ...base };
  const out = { ...base };
  for (const [key, value] of Object.entries(overlay)) {
    out[key] = isDictionary(value) && isDictionary(out[key])
      ? deepMerge(out[key], value)
      : value;
  }
  return out;
}

/** Install host-provided or bundled copy; non-dictionary input clears it. */
export function applyMessages(next) {
  messages = isDictionary(next?.messages) ? next.messages : {};
  fallback = isDictionary(next?.fallback) ? next.fallback : {};
}

/** Canvas-style bundled dictionaries next to this module. */
export async function loadBundledDictionary(code) {
  const normalized = normalizeLanguage(code) || "en";
  if (bundledCache.has(normalized)) return bundledCache.get(normalized);
  const url = new URL(`./messages/${normalized}.json`, import.meta.url);
  let dictionary = {};
  try {
    if (typeof fetch === "function") {
      const controller = typeof AbortController === "function" ? new AbortController() : null;
      const timer = controller ? setTimeout(() => controller.abort(), 1500) : null;
      try {
        const response = await fetch(url, controller ? { signal: controller.signal } : {});
        if (response.ok) {
          const data = await response.json();
          if (isDictionary(data)) dictionary = data;
        }
      } finally {
        if (timer) clearTimeout(timer);
      }
    }
  } catch {
    /* try Node read below */
  }
  if (!Object.keys(dictionary).length && typeof process !== "undefined" && process.versions?.node) {
    try {
      const { readFileSync } = await import("node:fs");
      const data = JSON.parse(readFileSync(url, "utf8"));
      if (isDictionary(data)) dictionary = data;
    } catch {
      dictionary = {};
    }
  }
  bundledCache.set(normalized, dictionary);
  return dictionary;
}

async function loadBundledPair(code) {
  const normalized = normalizeLanguage(code) || "en";
  const [bundledSelected, bundledEn] = await Promise.all([
    loadBundledDictionary(normalized),
    normalized === "en" ? Promise.resolve(null) : loadBundledDictionary("en"),
  ]);
  const english = bundledEn || (normalized === "en" ? bundledSelected : {});
  return {
    normalized,
    messages: bundledSelected,
    fallback: english,
  };
}

// The Browser host installs services on iframe load, which can follow module evaluation.
function installedServices(target) {
  if (typeof target.topviewHomeServices?.getMessages === "function") return Promise.resolve(target.topviewHomeServices);
  return new Promise((resolve) => {
    target.addEventListener("topview:services-installed", () => resolve(target.topviewHomeServices), { once: true });
  });
}

async function loadHostDictionaries(code, { target, timeoutMs, waitForInstall = true }) {
  let timer;
  try {
    const timeout = new Promise((_, reject) => {
      timer = setTimeout(() => reject(new Error("Plugin messages timed out")), timeoutMs);
    });
    let services = target.topviewHomeServices;
    if (typeof services?.getMessages !== "function") {
      if (!waitForInstall) return { messages: {}, fallback: {} };
      services = await Promise.race([installedServices(target), timeout]);
    }
    if (typeof services?.getMessages !== "function") {
      return { messages: {}, fallback: {} };
    }
    const result = await Promise.race([services.getMessages(code), timeout]);
    return {
      messages: isDictionary(result?.messages) ? result.messages : {},
      fallback: isDictionary(result?.fallback) ? result.fallback : {},
    };
  } catch {
    return { messages: {}, fallback: {} };
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Prefer host dictionaries when present (production main-site).
 * Otherwise use bundled selected language with English fallback.
 *
 * `waitForHost` (default true) keeps test / explicit callers able to resolve host
 * copy. The homepage init path uses bundled-first and upgrades in the background.
 */
export async function loadMessages(code, {
  target = globalThis,
  timeoutMs = MESSAGES_TIMEOUT_MS,
} = {}) {
  // Host-only loader. Empty on missing/failed/malformed host — homepage init
  // paints bundled dictionaries separately and overlays host when it arrives.
  const normalized = normalizeLanguage(code) || "en";
  return loadHostDictionaries(normalized, {
    target,
    timeoutMs,
    waitForInstall: true,
  });
}

export async function loadBundledMessages(code) {
  const bundled = await loadBundledPair(code);
  return { messages: bundled.messages, fallback: bundled.fallback };
}

/**
 * Markup carries English defaults: `data-i18n` replaces the element's own text, and
 * `data-i18n-attrs="aria-label:key;placeholder:key"` replaces attributes.
 */
function localizeMarkup() {
  document.documentElement.lang = language;
  document.documentElement.dir = language === "ar" ? "rtl" : "ltr";
  for (const element of document.querySelectorAll("[data-i18n]")) {
    const key = element.dataset.i18n;
    if (!hasMessage(key)) continue;
    const text = [...element.childNodes].reverse().find((node) => node.nodeType === Node.TEXT_NODE && node.data.trim());
    if (text) text.data = text.data.replace(text.data.trim(), () => t(key));
    else if (!element.children.length) element.textContent = t(key);
  }
  for (const element of document.querySelectorAll("[data-i18n-attrs]")) {
    for (const pair of element.dataset.i18nAttrs.split(";")) {
      const [attr, key] = pair.split(":").map((part) => part.trim());
      if (attr && key && hasMessage(key)) element.setAttribute(attr, t(key));
    }
  }
}

function bindLanguageMenu() {
  const shell = document.querySelector(".topbar-language");
  const trigger = document.querySelector("#language-button");
  const list = document.querySelector("#language-options");
  if (!shell || !trigger || !list) return;
  // Rebuild when host copy upgrades Follow Agent / when locale reinits.
  list.replaceChildren();
  const url = new URL(location.href);
  const manual = preference() || normalizeLanguage(url.searchParams.get("choice"));
  // Prefer host/bundled copy; never paint the raw key if messages are missing.
  const followHostLabel = hasMessage("header.followCodex")
    ? t("header.followCodex")
    : "Follow Agent";
  const options = [{ value: "", label: followHostLabel }, ...languageOptions];
  for (const { value, label } of options) {
    const button = document.createElement("button");
    button.type = "button";
    button.role = "option";
    button.textContent = label;
    button.lang = value || language;
    button.dir = "auto";
    const selected = manual === value || (!manual && !value);
    button.setAttribute("aria-selected", String(selected));
    if (selected) {
      const check = document.createElement("span");
      check.textContent = "✓";
      check.setAttribute("aria-hidden", "true");
      button.append(check);
    }
    button.addEventListener("click", () => {
      // Durable manual choice lives in the URL; memory + optional disk mirror it.
      setPreference(value || null);
      if (value) url.searchParams.set("choice", value);
      else url.searchParams.delete("choice");
      location.replace(url.href);
    });
    list.append(button);
  }
  if (shell.dataset.languageBound === "1") return;
  shell.dataset.languageBound = "1";
  function setOpen(open) {
    list.hidden = !open;
    trigger.setAttribute("aria-expanded", String(open));
  }
  trigger.addEventListener("click", (event) => {
    event.stopPropagation();
    setOpen(list.hidden);
    if (!list.hidden) list.querySelector('[aria-selected="true"]')?.focus();
  });
  document.addEventListener("click", (event) => {
    if (!list.hidden && !shell.contains(event.target)) setOpen(false);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || list.hidden) return;
    setOpen(false);
    trigger.focus();
  });
}

async function upgradeFromHost(code, bundledPair, { target = globalThis, timeoutMs = MESSAGES_TIMEOUT_MS } = {}) {
  const host = await loadHostDictionaries(code, {
    target,
    timeoutMs,
    waitForInstall: true,
  });
  if (!Object.keys(host.messages).length) return false;
  applyMessages({
    messages: deepMerge(bundledPair.messages, host.messages),
    fallback: Object.keys(host.fallback).length
      ? deepMerge(bundledPair.fallback, host.fallback)
      : bundledPair.fallback,
  });
  if (browser) {
    localizeMarkup();
    bindLanguageMenu();
    window.dispatchEvent(new CustomEvent("topview:messages-upgraded", { detail: { source: "host" } }));
  }
  return true;
}

if (browser) {
  // The same-origin main-site wrapper forwards the locale from MCP host context.
  window.addEventListener("topview:host-locale", ({ detail }) => {
    const host = normalizeLanguage(detail) || "en";
    const url = new URL(location.href);
    if (normalizeLanguage(url.searchParams.get("hostLocale")) === host) return;
    url.searchParams.set("hostLocale", host);
    if (preference() || url.searchParams.has("choice") || host === language) {
      history.replaceState(null, "", url.href);
    } else {
      location.replace(url.href);
    }
  });
}

/** Settles after host upgrade attempt (success, empty, or timeout). */
export let hostMessagesReady = Promise.resolve(false);

async function initializeLocale() {
  if (!browser) return;
  const params = new URLSearchParams(location.search);
  // URL choice / memory / optional disk, then host locale, then English.
  language =
    preference() ||
    normalizeLanguage(params.get("hostLocale")) ||
    "en";
  // First paint: bundled dictionaries only — never block on host getMessages.
  const bundled = await loadBundledPair(language);
  applyMessages({ messages: bundled.messages, fallback: bundled.fallback });
  if (!Object.keys(messages).length && !Object.keys(fallback).length) language = "en";
  localizeMarkup();
  bindLanguageMenu();
  // Host copy still preferred per-key when it arrives. Do not block first paint
  // on a missing host (up to 8s); if getMessages is already installed, overlay now
  // so callers awaiting localeReady see host copy.
  hostMessagesReady = upgradeFromHost(language, bundled).catch(() => false);
  if (typeof globalThis.topviewHomeServices?.getMessages === "function") {
    await hostMessagesReady;
  }
}
export const localeReady = initializeLocale();
if (browser) {
  window.TopviewHomeLocale = {
    t,
    ready: localeReady,
    get hostReady() { return hostMessagesReady; },
    get language() { return language; },
  };
}
