/**
 * Prompt media tags + @ mention menu — aligned with Canvas ReferenceMentionEditor
 * protocol (@Image1 / @Video2), keyboard, insert/delete, and duplicate mentions.
 */
import { hasMessage, t } from "./locale.mjs";

const TOKEN_RE = /@(Image|Video|Audio)(\d+)/g;
const TRAILING_MENTION_QUERY_RE = /@([\p{L}\p{N}_-]*)$/u;

function copy(key, fallback) {
  return hasMessage(key) ? t(key) : fallback;
}

function kindLabel(kind) {
  if (kind === "video") return "Video";
  if (kind === "audio") return "Audio";
  return "Image";
}

export function tokenForItem(item) {
  if (item?.token) return item.token;
  return `${kindLabel(item?.kind)}${item?.tokenIndex || 1}`;
}

export function displayLabelForToken(token) {
  const match = /^(Image|Video|Audio)(\d+)$/.exec(String(token || "").trim());
  if (!match) return token;
  return `${match[1]} ${match[2]}`;
}

export function ensureMediaTokens(items) {
  const counters = { image: 0, video: 0, audio: 0 };
  for (const item of items || []) {
    if (!item.token) {
      const kind = item.kind || "image";
      counters[kind] = (counters[kind] || 0) + 1;
      item.tokenIndex = counters[kind];
      item.token = `${kindLabel(kind)}${counters[kind]}`;
    } else {
      const match = /^(Image|Video|Audio)(\d+)$/.exec(item.token);
      if (match) {
        const kind =
          match[1] === "Video" ? "video" : match[1] === "Audio" ? "audio" : "image";
        const n = Number(match[2]);
        counters[kind] = Math.max(counters[kind] || 0, n);
        item.tokenIndex = n;
      }
    }
    item.displayLabel = displayLabelForToken(item.token);
  }
  return items;
}

function editorEl(root) {
  return root.querySelector("#creation-prompt-input");
}

function menuEl(root) {
  return root.querySelector("#creation-mention-menu");
}

function mentionMenuState(root) {
  if (!root._mentionMenu) {
    root._mentionMenu = { items: [], index: 0, query: "" };
  }
  return root._mentionMenu;
}

function serializeFromNode(node, into) {
  if (node.nodeType === Node.TEXT_NODE) {
    into.text += node.textContent || "";
    return;
  }
  if (node.nodeType !== Node.ELEMENT_NODE) return;
  const el = /** @type {HTMLElement} */ (node);
  if (el.dataset?.mentionToken) {
    into.text += `@${el.dataset.mentionToken}`;
    return;
  }
  if (el.tagName === "BR") {
    into.text += "\n";
    return;
  }
  for (const child of el.childNodes) serializeFromNode(child, into);
  if (el.tagName === "DIV" || el.tagName === "P") into.text += "\n";
}

function extractPlainText(editor) {
  if (!editor) return "";
  const into = { text: "" };
  for (const child of editor.childNodes) serializeFromNode(child, into);
  return into.text.replace(/\n+$/, "");
}

/**
 * Protocol text + caret offset (chips count as `@ImageN` length).
 * Matches Canvas extractTextFromEditor / getProtocolOffsetBeforeRange.
 */
function getProtocolState(editor) {
  const text = extractPlainText(editor);
  const selection = window.getSelection();
  if (!selection || selection.rangeCount === 0 || !editor) {
    return { text, caret: text.length };
  }
  const range = selection.getRangeAt(0);
  if (!editor.contains(range.endContainer)) {
    return { text, caret: text.length };
  }
  const prefix = document.createRange();
  prefix.selectNodeContents(editor);
  prefix.setEnd(range.endContainer, range.endOffset);
  const into = { text: "" };
  const frag = prefix.cloneContents();
  for (const child of frag.childNodes) serializeFromNode(child, into);
  const caret = Math.max(0, Math.min(into.text.length, text.length));
  return { text, caret };
}

function placeCaretAtProtocolOffset(editor, targetOffset) {
  if (!editor) return;
  const target = Math.max(0, targetOffset);
  let offset = 0;
  let placed = false;
  const range = document.createRange();

  const finish = () => {
    const selection = window.getSelection();
    if (!selection) return;
    selection.removeAllRanges();
    selection.addRange(range);
  };

  const walk = (node) => {
    if (placed) return;
    if (node.nodeType === Node.TEXT_NODE) {
      const len = (node.textContent || "").length;
      if (target <= offset + len) {
        range.setStart(node, Math.max(0, target - offset));
        range.collapse(true);
        placed = true;
        return;
      }
      offset += len;
      return;
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return;
    const el = /** @type {HTMLElement} */ (node);
    if (el.dataset?.mentionToken) {
      const len = `@${el.dataset.mentionToken}`.length;
      if (target <= offset) {
        range.setStartBefore(el);
        range.collapse(true);
        placed = true;
        return;
      }
      if (target < offset + len) {
        // Atomic chip — land after (Canvas treats mention as one unit).
        range.setStartAfter(el);
        range.collapse(true);
        placed = true;
        return;
      }
      if (target === offset + len) {
        range.setStartAfter(el);
        range.collapse(true);
        placed = true;
        return;
      }
      offset += len;
      return;
    }
    if (el.tagName === "BR") {
      if (target <= offset) {
        range.setStartBefore(el);
        range.collapse(true);
        placed = true;
        return;
      }
      if (target === offset + 1) {
        range.setStartAfter(el);
        range.collapse(true);
        placed = true;
        return;
      }
      offset += 1;
      return;
    }
    for (const child of [...el.childNodes]) walk(child);
    if (!placed && el !== editor && (el.tagName === "DIV" || el.tagName === "P")) {
      if (target === offset) {
        range.setStart(el, el.childNodes.length);
        range.collapse(true);
        placed = true;
        return;
      }
      offset += 1;
    }
  };

  for (const child of [...editor.childNodes]) walk(child);
  if (!placed) {
    range.selectNodeContents(editor);
    range.collapse(false);
  }
  finish();
}

function resolveTrailingMentionQueryRange(value, caret) {
  const end = Math.max(0, Math.min(caret, value.length));
  const before = value.slice(0, end);
  const match = before.match(TRAILING_MENTION_QUERY_RE);
  if (!match) return null;
  return {
    start: end - match[0].length,
    end,
  };
}

function insertMentionTokenAtRange(value, range, token) {
  const start = Math.max(0, Math.min(range.start, value.length));
  const end = Math.max(start, Math.min(range.end, value.length));
  const before = value.slice(0, start);
  const after = value.slice(end);
  return {
    value: `${before}${token}${after}`,
    caret: before.length + token.length,
  };
}

function parseMentionCells(value) {
  const cells = [];
  let last = 0;
  TOKEN_RE.lastIndex = 0;
  let match;
  const source = String(value || "");
  while ((match = TOKEN_RE.exec(source))) {
    if (match.index > last) {
      cells.push({ kind: "text", raw: source.slice(last, match.index) });
    }
    cells.push({ kind: "mention", raw: match[0] });
    last = match.index + match[0].length;
  }
  if (last < source.length) {
    cells.push({ kind: "text", raw: source.slice(last) });
  }
  return cells;
}

/** Canvas deleteAdjacentReferenceMentionToken — atomic chip delete at edges. */
function deleteAdjacentMentionToken(value, caret, direction) {
  const safeCaret = Math.max(0, Math.min(caret, value.length));
  let offset = 0;
  for (const cell of parseMentionCells(value)) {
    const start = offset;
    const end = start + cell.raw.length;
    offset = end;
    if (cell.kind !== "mention") continue;
    const adjacent =
      direction === "backward" ? end === safeCaret : start === safeCaret;
    if (!adjacent) continue;
    return {
      value: `${value.slice(0, start)}${value.slice(end)}`,
      caret: start,
    };
  }
  return null;
}

/** Canvas deleteAdjacentReferenceMentionWhitespace — keep chips inline. */
function deleteAdjacentMentionWhitespace(value, caret, direction) {
  const safeCaret = Math.max(0, Math.min(caret, value.length));
  const target = direction === "backward" ? safeCaret - 1 : safeCaret;
  if (target < 0 || target >= value.length || !/[ \t\u00a0]/.test(value[target] || "")) {
    return null;
  }
  let offset = 0;
  let touchesMention = false;
  for (const cell of parseMentionCells(value)) {
    const start = offset;
    const end = start + cell.raw.length;
    offset = end;
    if (cell.kind !== "mention") continue;
    if (end === target || start === target + 1) {
      touchesMention = true;
      break;
    }
  }
  if (!touchesMention) return null;
  return {
    value: `${value.slice(0, target)}${value.slice(target + 1)}`,
    caret: direction === "backward" ? target : safeCaret,
  };
}

function createChip(asset) {
  const chip = document.createElement("span");
  chip.className = "creation-mention-pill";
  chip.contentEditable = "false";
  chip.dataset.mentionToken = asset.token;
  chip.setAttribute("role", "img");
  chip.setAttribute("aria-label", asset.displayLabel || asset.token);

  if (asset.previewUrl && (asset.kind === "image" || asset.kind === "video")) {
    const thumb = document.createElement(asset.kind === "video" ? "video" : "img");
    thumb.className = "creation-mention-pill-thumb";
    thumb.src = asset.previewUrl;
    if (asset.kind === "video") {
      thumb.muted = true;
      thumb.playsInline = true;
      thumb.preload = "metadata";
    } else {
      thumb.alt = "";
    }
    chip.append(thumb);
  } else {
    const glyph = document.createElement("span");
    glyph.className = "creation-mention-pill-glyph";
    glyph.textContent = asset.kind === "audio" ? "♪" : "@";
    chip.append(glyph);
  }
  const label = document.createElement("span");
  label.className = "creation-mention-pill-label";
  label.textContent = asset.displayLabel || displayLabelForToken(asset.token);
  chip.append(label);
  return chip;
}

function renderValueIntoEditor(editor, value, assetsByToken) {
  const frag = document.createDocumentFragment();
  const source = String(value || "");
  let last = 0;
  TOKEN_RE.lastIndex = 0;
  let match;
  while ((match = TOKEN_RE.exec(source))) {
    if (match.index > last) {
      frag.append(document.createTextNode(source.slice(last, match.index)));
    }
    const token = `${match[1]}${match[2]}`;
    const asset = assetsByToken.get(token) || {
      token,
      displayLabel: displayLabelForToken(token),
      kind:
        match[1] === "Video" ? "video" : match[1] === "Audio" ? "audio" : "image",
    };
    frag.append(createChip(asset));
    last = match.index + match[0].length;
  }
  if (last < source.length) {
    frag.append(document.createTextNode(source.slice(last)));
  }
  if (!frag.childNodes.length) {
    frag.append(document.createTextNode(""));
  }
  editor.replaceChildren(frag);
}

function assetsMap(root) {
  const items = root._creationState?.media?.items || [];
  ensureMediaTokens(items);
  return new Map(items.map((item) => [item.token, item]));
}

export function getCreationPromptText(root) {
  const editor = editorEl(root);
  if (!editor) return "";
  if (editor.tagName === "TEXTAREA") return editor.value || "";
  return extractPlainText(editor);
}

export function setCreationPromptText(root, value, caretOffset = null) {
  const editor = editorEl(root);
  if (!editor) return;
  if (editor.tagName === "TEXTAREA") {
    editor.value = value || "";
    if (typeof caretOffset === "number") {
      const next = Math.max(0, Math.min(caretOffset, editor.value.length));
      editor.setSelectionRange(next, next);
    }
    return;
  }
  renderValueIntoEditor(editor, value || "", assetsMap(root));
  syncPlaceholder(root);
  if (typeof caretOffset === "number") {
    placeCaretAtProtocolOffset(editor, caretOffset);
  }
}

/**
 * Append `@Token` at end. Same asset may appear more than once (Canvas).
 * Does not synthesize surrounding whitespace.
 */
export function appendMentionToken(root, item) {
  if (!item) return;
  ensureMediaTokens([item]);
  const current = getCreationPromptText(root);
  const needle = `@${item.token}`;
  const next = `${current}${needle}`;
  setCreationPromptText(root, next, next.length);
  root.dispatchEvent(new CustomEvent("creation-prompt-change", { bubbles: true }));
}

export function stripMentionToken(root, token) {
  if (!token) return;
  const current = getCreationPromptText(root);
  const next = current
    .replace(new RegExp(`@${token}\\b`, "g"), "")
    .replace(/[ \t]{2,}/g, " ")
    .trim();
  if (next !== current) {
    setCreationPromptText(root, next);
    root.dispatchEvent(new CustomEvent("creation-prompt-change", { bubbles: true }));
  }
}

export function refreshMentionChips(root) {
  const editor = editorEl(root);
  if (!editor || editor.tagName === "TEXTAREA") return;
  const { text, caret } = getProtocolState(editor);
  setCreationPromptText(root, text, caret);
}

function syncPlaceholder(root) {
  const editor = editorEl(root);
  if (!editor || editor.tagName === "TEXTAREA") return;
  const empty = !extractPlainText(editor).trim();
  editor.dataset.empty = empty ? "1" : "0";
  editor.classList.toggle("is-empty", empty);
}

export function closeMentionMenu(root) {
  const menu = menuEl(root);
  if (!menu) return;
  menu.hidden = true;
  menu.replaceChildren();
  menu.style.left = "";
  menu.style.top = "";
  menu.style.bottom = "";
  menu.style.right = "";
  menu.style.width = "";
  const state = mentionMenuState(root);
  state.items = [];
  state.index = 0;
  state.query = "";
}

export function isMentionMenuOpen(root) {
  const menu = menuEl(root);
  return Boolean(menu && !menu.hidden);
}

/** Canvas measureCaretRect — anchor mention menu to the live caret. */
function measureCaretRect(editor) {
  const selection = window.getSelection();
  if (selection?.rangeCount && editor.contains(selection.getRangeAt(0).endContainer)) {
    const range = selection.getRangeAt(0).cloneRange();
    range.collapse(false);
    const rect = Array.from(range.getClientRects()).find(
      (item) => item.width > 0 || item.height > 0,
    );
    if (rect) return { left: rect.right, top: rect.top, bottom: rect.bottom };

    // Collapsed caret often has an empty client rect — probe with a marker.
    const marker = document.createElement("span");
    marker.textContent = "\u200b";
    marker.style.cssText =
      "display:inline-block;width:0;height:1em;overflow:hidden;vertical-align:baseline;";
    const probe = range.cloneRange();
    probe.insertNode(marker);
    const markerRect = marker.getBoundingClientRect();
    const parent = marker.parentNode;
    parent?.removeChild(marker);
    // Normalize any empty text nodes the insert may have split.
    parent?.normalize?.();
    try {
      selection.removeAllRanges();
      selection.addRange(range);
    } catch {
      /* ignore */
    }
    if (markerRect && (markerRect.width > 0 || markerRect.height > 0 || markerRect.left > 0)) {
      return {
        left: markerRect.left,
        top: markerRect.top,
        bottom: markerRect.bottom || markerRect.top + 16,
      };
    }
  }
  const fallback = editor.getBoundingClientRect();
  return {
    left: fallback.left + 8,
    top: fallback.bottom - 4,
    bottom: fallback.bottom,
  };
}

function positionMentionMenu(root) {
  const menu = menuEl(root);
  const editor = editorEl(root);
  if (!menu || !editor || menu.hidden) return;
  const MENU_GAP = 6;
  const MENU_MAX_H = 220;
  const MENU_W = Math.min(280, window.innerWidth - 16);
  const caret = measureCaretRect(editor);
  const spaceBelow = window.innerHeight - caret.bottom - MENU_GAP;
  const openUpward = spaceBelow < MENU_MAX_H && caret.top > spaceBelow;
  const left = Math.max(8, Math.min(caret.left, window.innerWidth - MENU_W - 8));
  menu.style.width = `${MENU_W}px`;
  menu.style.left = `${left}px`;
  menu.style.right = "auto";
  if (openUpward) {
    menu.style.top = "auto";
    menu.style.bottom = `${Math.max(8, window.innerHeight - caret.top + MENU_GAP)}px`;
  } else {
    menu.style.top = `${caret.bottom + MENU_GAP}px`;
    menu.style.bottom = "auto";
  }
}

function applyMentionActiveOption(root) {
  const menu = menuEl(root);
  const state = mentionMenuState(root);
  if (!menu || menu.hidden || !state.items.length) return;
  const options = [...menu.querySelectorAll(".creation-mention-option")];
  const index = ((state.index % options.length) + options.length) % options.length;
  state.index = index;
  options.forEach((el, i) => {
    const active = i === index;
    el.classList.toggle("is-active", active);
    el.setAttribute("aria-selected", active ? "true" : "false");
  });
  options[index]?.scrollIntoView({ block: "nearest" });
}

function openMentionMenu(root, query) {
  const menu = menuEl(root);
  const editor = editorEl(root);
  if (!menu || !editor) return;
  const items = ensureMediaTokens([...(root._creationState?.media?.items || [])]);
  const q = String(query || "").toLowerCase();
  const filtered = items.filter((item) => {
    const hay = `${item.token} ${item.displayLabel} ${item.file?.name || ""}`.toLowerCase();
    return !q || hay.includes(q);
  });
  const state = mentionMenuState(root);
  const queryChanged = state.query !== q;
  state.query = q;
  state.items = filtered;
  if (queryChanged || state.index >= filtered.length) {
    state.index = 0;
  }

  menu.replaceChildren();
  const title = document.createElement("div");
  title.className = "creation-mention-menu-title";
  title.textContent = copy("creation.addedReferences", "Added references");
  menu.append(title);

  if (!filtered.length) {
    const empty = document.createElement("div");
    empty.className = "creation-mention-menu-empty";
    empty.textContent = items.length
      ? copy("creation.noMatchingReferences", "No matching references")
      : copy("creation.uploadMediaFirst", "Upload media first, then type @");
    menu.append(empty);
  } else {
    filtered.forEach((item, index) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "creation-mention-option";
      btn.setAttribute("role", "option");
      btn.id = `creation-mention-option-${item.token}-${index}`;
      btn.dataset.token = item.token;
      if (item.previewUrl && item.kind !== "audio") {
        const thumb = document.createElement(item.kind === "video" ? "video" : "img");
        thumb.className = "creation-mention-option-thumb";
        thumb.src = item.previewUrl;
        if (item.kind === "video") {
          thumb.muted = true;
          thumb.playsInline = true;
          thumb.preload = "metadata";
        } else thumb.alt = "";
        btn.append(thumb);
      }
      const meta = document.createElement("span");
      meta.className = "creation-mention-option-label";
      meta.textContent = item.displayLabel || item.token;
      btn.append(meta);
      btn.addEventListener("mousedown", (event) => {
        event.preventDefault();
        insertMentionFromMenu(root, item);
      });
      btn.addEventListener("mouseenter", () => {
        state.index = index;
        applyMentionActiveOption(root);
      });
      menu.append(btn);
    });
  }
  menu.hidden = false;
  applyMentionActiveOption(root);
  positionMentionMenu(root);
}

/**
 * Replace caret `@query` with `@Token`. Same asset may be inserted again.
 * Caret lands immediately after the new chip (Canvas).
 */
function insertMentionFromMenu(root, item) {
  const editor = editorEl(root);
  if (!editor || !item) return;
  ensureMediaTokens([item]);
  const { text, caret } = getProtocolState(editor);
  const queryRange = resolveTrailingMentionQueryRange(text, caret);
  const range = queryRange || { start: caret, end: caret };
  const insertion = insertMentionTokenAtRange(text, range, `@${item.token}`);
  setCreationPromptText(root, insertion.value, insertion.caret);
  closeMentionMenu(root);
  editor.focus();
  placeCaretAtProtocolOffset(editor, insertion.caret);
  root.dispatchEvent(new CustomEvent("creation-prompt-change", { bubbles: true }));
}

function selectActiveMention(root) {
  const state = mentionMenuState(root);
  const item = state.items[state.index];
  if (!item) return false;
  insertMentionFromMenu(root, item);
  return true;
}

/** Complete chip tokens like Image1 — caret after them must NOT open the @ menu. */
function isCompleteMentionTokenQuery(query) {
  return /^(Image|Video|Audio)\d+$/i.test(String(query || ""));
}

/**
 * Text before caret for @ detection — mention chips do NOT serialize as `@Image1`.
 * Otherwise typing after a chip (`@Image1` + `a` → `@Image1a`) falsely looks like a
 * live @query. Chips are a hard boundary; only a real typed `@` in a text node counts.
 */
function extractTypingTextBeforeCaret(editor) {
  if (!editor || editor.tagName === "TEXTAREA") {
    return String(editor?.value || "");
  }
  const selection = window.getSelection();
  if (!selection || selection.rangeCount === 0) return "";
  const range = selection.getRangeAt(0);
  if (!editor.contains(range.endContainer)) return "";

  const pre = range.cloneRange();
  pre.selectNodeContents(editor);
  pre.setEnd(range.endContainer, range.endOffset);
  const fragment = pre.cloneContents();

  let text = "";
  const walk = (node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      text += node.textContent || "";
      return;
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return;
    const el = /** @type {HTMLElement} */ (node);
    if (el.dataset?.mentionToken || el.classList?.contains("creation-mention-pill")) {
      return;
    }
    if (el.tagName === "BR") {
      text += "\n";
      return;
    }
    for (const child of el.childNodes) walk(child);
    if (el.tagName === "DIV" || el.tagName === "P") text += "\n";
  };
  for (const child of fragment.childNodes) walk(child);
  return text;
}

/**
 * Open only for a real trailing `@query` typed in a text node.
 * `fromInput: true` required to open; caret/keyup alone only closes / keeps open.
 */
function updateMentionMenuFromCaret(root, { fromInput = false } = {}) {
  const editor = editorEl(root);
  const text = extractTypingTextBeforeCaret(editor);
  const match = text.match(TRAILING_MENTION_QUERY_RE);
  if (!match || isCompleteMentionTokenQuery(match[1])) {
    closeMentionMenu(root);
    return;
  }
  if (!fromInput) {
    const menu = menuEl(root);
    if (!menu || menu.hidden) return;
  }
  openMentionMenu(root, match[1]);
}

function applyDeletion(root, deletion) {
  const editor = editorEl(root);
  if (!editor || !deletion) return false;
  setCreationPromptText(root, deletion.value, deletion.caret);
  editor.focus();
  placeCaretAtProtocolOffset(editor, deletion.caret);
  updateMentionMenuFromCaret(root, { fromInput: false });
  root.dispatchEvent(new CustomEvent("creation-prompt-change", { bubbles: true }));
  return true;
}

function deleteAtCurrentSelection(root, direction) {
  const editor = editorEl(root);
  if (!editor || editor.tagName === "TEXTAREA") return false;
  const selection = window.getSelection();
  if (!selection || selection.rangeCount === 0 || !selection.isCollapsed) return false;
  const { text, caret } = getProtocolState(editor);
  const deletion =
    deleteAdjacentMentionToken(text, caret, direction) ||
    deleteAdjacentMentionWhitespace(text, caret, direction);
  if (!deletion) return false;
  return applyDeletion(root, deletion);
}

/**
 * Skip across an adjacent mention chip with ←/→ (Canvas moveAcrossMention lite).
 */
function moveAcrossMention(root, direction) {
  const editor = editorEl(root);
  if (!editor || editor.tagName === "TEXTAREA") return false;
  const selection = window.getSelection();
  if (!selection?.rangeCount || !selection.isCollapsed) return false;
  const { text, caret } = getProtocolState(editor);
  let offset = 0;
  for (const cell of parseMentionCells(text)) {
    const start = offset;
    const end = start + cell.raw.length;
    offset = end;
    if (cell.kind !== "mention") continue;
    if (direction === "left" && end === caret) {
      placeCaretAtProtocolOffset(editor, start);
      return true;
    }
    if (direction === "right" && start === caret) {
      placeCaretAtProtocolOffset(editor, end);
      return true;
    }
  }
  return false;
}

function handleMentionKeyDown(root, event) {
  if (event.isComposing) return;
  const editor = editorEl(root);
  if (!editor) return;
  const menuOpen = isMentionMenuOpen(root);
  const state = mentionMenuState(root);

  if (menuOpen) {
    if (event.key === "Escape") {
      event.preventDefault();
      closeMentionMenu(root);
      return;
    }
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      if (!state.items.length) return;
      event.preventDefault();
      const delta = event.key === "ArrowDown" ? 1 : -1;
      state.index = (state.index + delta + state.items.length) % state.items.length;
      applyMentionActiveOption(root);
      return;
    }
    if (
      (event.key === "Enter" && !event.ctrlKey && !event.metaKey) ||
      event.key === "Tab"
    ) {
      if (!state.items.length) return;
      event.preventDefault();
      selectActiveMention(root);
      return;
    }
  }

  if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
    // Let creation-prompt submit; clear menu first like Canvas.
    closeMentionMenu(root);
    return;
  }

  if (!menuOpen && (event.key === "ArrowLeft" || event.key === "ArrowRight")) {
    if (moveAcrossMention(root, event.key === "ArrowLeft" ? "left" : "right")) {
      event.preventDefault();
    }
    return;
  }

  if (event.key === "Backspace" || event.key === "Delete") {
    const direction = event.key === "Backspace" ? "backward" : "forward";
    if (deleteAtCurrentSelection(root, direction)) {
      event.preventDefault();
    }
  }
}

function handleMentionBeforeInput(root, event) {
  if (event.isComposing || !event.cancelable) return;
  const direction =
    event.inputType === "deleteContentBackward"
      ? "backward"
      : event.inputType === "deleteContentForward"
        ? "forward"
        : null;
  if (!direction) return;
  if (deleteAtCurrentSelection(root, direction)) {
    event.preventDefault();
  }
}

export function bindCreationMention(root) {
  const editor = editorEl(root);
  if (!editor || editor.dataset.mentionBound === "1") return;
  editor.dataset.mentionBound = "1";

  if (editor.tagName !== "TEXTAREA") {
    editor.setAttribute("role", "textbox");
    editor.setAttribute("aria-multiline", "true");
    editor.setAttribute("aria-autocomplete", "list");
    editor.setAttribute("aria-controls", "creation-mention-menu");
    editor.contentEditable = "true";
    syncPlaceholder(root);
  }

  const onInput = () => {
    syncPlaceholder(root);
    updateMentionMenuFromCaret(root, { fromInput: true });
    root.dispatchEvent(new CustomEvent("creation-prompt-change", { bubbles: true }));
  };

  const repositionIfOpen = () => {
    if (isMentionMenuOpen(root)) positionMentionMenu(root);
  };

  editor.addEventListener("input", onInput);
  editor.addEventListener("keydown", (event) => handleMentionKeyDown(root, event));
  editor.addEventListener("beforeinput", (event) => handleMentionBeforeInput(root, event));
  // keyup/click: never auto-open; only close when the trailing @query is gone/complete
  editor.addEventListener("keyup", () => {
    updateMentionMenuFromCaret(root, { fromInput: false });
    repositionIfOpen();
  });
  editor.addEventListener("mouseup", () => {
    updateMentionMenuFromCaret(root, { fromInput: false });
    repositionIfOpen();
  });
  editor.addEventListener("scroll", repositionIfOpen, { passive: true });
  editor.addEventListener("blur", () => {
    // Delay so menu click can fire
    setTimeout(() => closeMentionMenu(root), 180);
  });
  editor.addEventListener("paste", (event) => {
    if (editor.tagName === "TEXTAREA") return;
    event.preventDefault();
    const text = event.clipboardData?.getData("text/plain") || "";
    document.execCommand("insertText", false, text);
  });

  window.addEventListener("resize", repositionIfOpen);
  window.addEventListener("scroll", repositionIfOpen, true);

  document.addEventListener(
    "pointerdown",
    (event) => {
      const menu = menuEl(root);
      if (!menu || menu.hidden) return;
      if (menu.contains(event.target) || editor.contains(event.target)) return;
      closeMentionMenu(root);
    },
    true,
  );
}

/** Programmatic @ insert from media strip AtSign button */
export function mentionAssetFromStrip(root, item) {
  appendMentionToken(root, item);
  const editor = editorEl(root);
  editor?.focus();
  const text = getCreationPromptText(root);
  placeCaretAtProtocolOffset(editor, text.length);
}
