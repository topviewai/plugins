/**
 * Creation media strip — Canvas EditableReference behaviors
 * (reorder / delete / replace / @ / preview), plugin home tokens.
 * Layout from creation-media-plan (Canvas resolveVideoUploadLayout).
 */
import {
  VideoUploadLayout,
  classifyFileKind,
  resolveMediaPlan,
} from "./creation-media-plan.mjs";
import {
  formatModelSwitchIncompatible,
  normalizeItemsForPlan,
  validateCreationMediaForTarget,
} from "./creation-media-switch.mjs";
import { validateCreationMediaFile } from "./creation-media-validate.mjs";
import {
  appendMentionToken,
  ensureMediaTokens,
  mentionAssetFromStrip,
  refreshMentionChips,
  stripMentionToken,
} from "./creation-mention.mjs";
import { hasMessage, language, t } from "./locale.mjs";
import { localizeHomeError } from "./errors.mjs";
import { toast as showToast } from "./toast.mjs";

function copy(key, fallback, values) {
  return hasMessage(key) ? t(key, values) : fallback;
}

/** Media limit failures → Canvas notifyLimitError (error toast). */
function toast(message, variant = "error") {
  showToast(message, variant);
}

function canPreviewMedia(item) {
  if (!item?.previewUrl) return false;
  if (item.file && Number(item.file.size) < 24) return false;
  return true;
}

function kindLabel(kind) {
  if (kind === "video") return copy("creation.kindVideo", "Video");
  if (kind === "audio") return copy("creation.kindAudio", "Audio");
  if (kind === "image") return copy("creation.kindImage", "Image");
  return copy("creation.kindFile", "File");
}

function roleLabel(role) {
  if (role === "first") return copy("creation.slotFirstFrame", "First frame");
  if (role === "end") return copy("creation.slotEndFrame", "End frame");
  return "";
}

function slotFullLabel(slot) {
  if (slot?.role === "first") return copy("creation.slotFirstFrame", "First frame");
  if (slot?.role === "end") return copy("creation.slotEndFrame", "End frame");
  return slot?.label || "";
}

/**
 * Empty-slot label lines. English keeps "First"/"frame" stacked; Chinese uses one
 * phrase (首帧图) so we never show broken "首帧" + "帧".
 */
function slotLines(slot) {
  if (slot?.role === "first" || slot?.role === "end") {
    const full = slotFullLabel(slot);
    const head =
      slot.role === "first"
        ? copy("creation.frameFirst", "First")
        : copy("creation.frameEnd", "End");
    const word = copy("creation.frameWord", "frame");
    if (word && head && full.toLowerCase() === `${head} ${word}`.toLowerCase()) {
      return [head, word];
    }
    return [full];
  }
  if (Array.isArray(slot?.labelLines) && slot.labelLines.length) return slot.labelLines;
  return String(slot?.label || "").split(/\s+/).filter(Boolean);
}

function revokeItem(item) {
  if (item?.previewUrl?.startsWith("blob:")) URL.revokeObjectURL(item.previewUrl);
}

function countByKind(items, kind) {
  return items.filter((item) => item.kind === kind).length;
}

function canAdd(plan, items, kind) {
  if (!plan) return false;
  if (items.length >= plan.maxTotal) return false;
  if (kind === "image") return plan.allowsImages && countByKind(items, "image") < plan.maxImages;
  if (kind === "video") return plan.allowsVideos && countByKind(items, "video") < plan.maxVideos;
  if (kind === "audio") return plan.allowsAudios && countByKind(items, "audio") < plan.maxAudios;
  return false;
}

function ensureMediaState(root) {
  const s = root._creationState;
  if (!s.media) {
    s.media = { items: [], plan: null, tokenSeq: { image: 0, video: 0, audio: 0 } };
  }
  if (!s.media.tokenSeq) s.media.tokenSeq = { image: 0, video: 0, audio: 0 };
  return s.media;
}

function nextToken(root, kind) {
  const media = ensureMediaState(root);
  const key = kind === "video" ? "video" : kind === "audio" ? "audio" : "image";
  media.tokenSeq[key] = (media.tokenSeq[key] || 0) + 1;
  // Token ids stay English (Image1 / Video1) so @ mentions match prompt parsing.
  const tokenBase = key === "video" ? "Video" : key === "audio" ? "Audio" : "Image";
  const label = kindLabel(key);
  return {
    tokenIndex: media.tokenSeq[key],
    token: `${tokenBase}${media.tokenSeq[key]}`,
    displayLabel: `${label} ${media.tokenSeq[key]}`,
  };
}

function notifyMediaChange(root) {
  ensureMediaTokens(ensureMediaState(root).items);
  refreshMentionChips(root);
  root.dispatchEvent(new CustomEvent("creation-media-change", { bubbles: true }));
}

function clearMedia(root, { keepCompatible = false } = {}) {
  const media = ensureMediaState(root);
  const plan = media.plan;
  const next = [];
  for (const item of media.items) {
    if (keepCompatible && plan && canAdd(plan, next, item.kind)) {
      const probe = [...next, item];
      const ok =
        (item.kind === "image" && plan.allowsImages && countByKind(probe, "image") <= plan.maxImages) ||
        (item.kind === "video" && plan.allowsVideos && countByKind(probe, "video") <= plan.maxVideos) ||
        (item.kind === "audio" && plan.allowsAudios && countByKind(probe, "audio") <= plan.maxAudios);
      if (ok && probe.length <= plan.maxTotal) {
        next.push(item);
        continue;
      }
    }
    if (item.token) stripMentionToken(root, item.token);
    revokeItem(item);
  }
  media.items = keepCompatible ? next : [];
}

function hidePreview() {
  document.querySelector("#creation-media-preview")?.remove();
}

function showPreview(item, anchor) {
  hidePreview();
  if (!canPreviewMedia(item) || item.kind === "audio") return;
  const pop = document.createElement("div");
  pop.id = "creation-media-preview";
  pop.className = "creation-media-preview";
  pop.setAttribute("role", "dialog");
  pop.setAttribute(
    "aria-label",
    item.displayLabel || item.file?.name || copy("creation.preview", "Preview"),
  );
  if (item.kind === "video") {
    const video = document.createElement("video");
    video.src = item.previewUrl;
    // Hover preview: muted autoplay, no player chrome.
    video.controls = false;
    video.autoplay = true;
    video.muted = true;
    video.defaultMuted = true;
    video.playsInline = true;
    video.loop = true;
    video.disablePictureInPicture = true;
    video.setAttribute("playsinline", "");
    video.setAttribute("webkit-playsinline", "");
    pop.append(video);
    void video.play()?.catch(() => {});
  } else {
    const img = document.createElement("img");
    img.src = item.previewUrl;
    img.alt = item.displayLabel || "";
    pop.append(img);
  }
  document.body.append(pop);
  const rect = anchor.getBoundingClientRect();
  const top = Math.min(window.innerHeight - 280, rect.bottom + 8);
  const left = Math.min(window.innerWidth - 280, Math.max(8, rect.left));
  pop.style.top = `${top}px`;
  pop.style.left = `${left}px`;
}

function reorderItems(items, sourceId, targetId, after) {
  const source = items.find((item) => item.id === sourceId);
  if (!source) return items;
  const sameKind = items.filter((item) => item.kind === source.kind);
  const reordered = (() => {
    const list = sameKind.filter((item) => item.id !== sourceId);
    let index = list.findIndex((item) => item.id === targetId);
    if (index < 0) return sameKind;
    if (after) index += 1;
    list.splice(index, 0, source);
    return list;
  })();
  let i = 0;
  return items.map((item) => (item.kind === source.kind ? reordered[i++] : item));
}

/** Canvas referencePointerSort — pick nearest same-scope tile + before/after gap. */
const DRAG_THRESHOLD = 4;
const INSERTION_SLOP = 6;

function findInsertionTarget(root, scope, x, y) {
  const candidates = root.querySelectorAll(
    `[data-reference-sort-scope="${scope}"][data-media-id]`,
  );
  let closest;
  for (const element of candidates) {
    const rect = element.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0 || y < rect.top || y > rect.bottom) {
      continue;
    }
    if (x < rect.left - INSERTION_SLOP || x > rect.right + INSERTION_SLOP) continue;
    const midpoint = (rect.left + rect.right) / 2;
    const distance = Math.abs(x - midpoint);
    if (!closest || distance < closest.distance) {
      closest = { element, after: x >= midpoint, distance };
    }
  }
  return closest;
}

function clearInsertionIndicators(root) {
  root.querySelectorAll("[data-reference-insertion]").forEach((node) => {
    delete node.dataset.referenceInsertion;
  });
}

/**
 * Canvas EditableReference: whole tile is draggable; non-sort corner buttons
 * (replace / remove / @) keep click and must not start a reorder.
 */
function startPointerSort(root, event, sourceId, kind) {
  if (event.button !== 0) return;
  const media = ensureMediaState(root);
  const ids = media.items.filter((item) => item.kind === kind).map((item) => item.id);
  if (ids.length < 2) return;
  const control =
    event.target instanceof Element
      ? event.target.closest(".creation-media-action")
      : null;
  if (control && !control.classList.contains("creation-media-action--sort")) {
    return;
  }
  event.preventDefault();
  event.stopPropagation();
  const pointerId = event.pointerId;
  const startX = event.clientX;
  const startY = event.clientY;
  const sourceEl = root.querySelector(`[data-media-id="${sourceId}"]`);
  let dragging = false;
  /** @type {{ element: Element, after: boolean, distance: number } | undefined} */
  let target;
  let highlighted;

  const clearIndicator = () => {
    if (highlighted) {
      delete highlighted.dataset.referenceInsertion;
      highlighted = undefined;
    }
    clearInsertionIndicators(root);
  };

  const onDragStart = (dragEvent) => {
    dragEvent.preventDefault();
  };

  const cleanup = () => {
    clearIndicator();
    root.querySelectorAll("[data-reference-dragging]").forEach((node) => {
      delete node.dataset.referenceDragging;
    });
    sourceEl?.removeEventListener("dragstart", onDragStart, true);
    window.removeEventListener("pointermove", onMove, true);
    window.removeEventListener("pointerup", onUp, true);
    window.removeEventListener("pointercancel", onCancel, true);
    window.removeEventListener("blur", onCancel);
    window.removeEventListener("keydown", onKeyDown, true);
  };

  const updateTarget = (pointer) => {
    target = findInsertionTarget(root, kind, pointer.clientX, pointer.clientY);
    clearIndicator();
    const id = target?.element?.dataset?.mediaId;
    const from = ids.indexOf(sourceId);
    const to = id === undefined ? -1 : ids.indexOf(id);
    if (!target || from < 0 || to < 0 || from === to) return;
    const rect = target.element.getBoundingClientRect();
    // Canvas: near center, prefer the gap toward the drag direction.
    if (target.distance < rect.width * 0.15) target.after = from < to;
    // Already adjacent in that direction — no visible no-op gap.
    if (target.after ? from === to + 1 : from === to - 1) return;
    highlighted = target.element;
    highlighted.dataset.referenceInsertion = target.after ? "after" : "before";
  };

  const onMove = (moveEvent) => {
    if (moveEvent.pointerId !== pointerId) return;
    const dx = moveEvent.clientX - startX;
    const dy = moveEvent.clientY - startY;
    if (!dragging && Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
    dragging = true;
    moveEvent.preventDefault();
    if (sourceEl) sourceEl.dataset.referenceDragging = "1";
    updateTarget(moveEvent);
  };

  const onUp = (upEvent) => {
    if (upEvent.pointerId !== pointerId) return;
    dragging ||=
      Math.hypot(upEvent.clientX - startX, upEvent.clientY - startY) >= DRAG_THRESHOLD;
    if (dragging) updateTarget(upEvent);
    const id = target?.element?.dataset?.mediaId;
    const after = Boolean(target?.after);
    cleanup();
    if (!dragging || !target || !id || id === sourceId) return;
    upEvent.preventDefault();
    media.items = reorderItems(media.items, sourceId, id, after);
    renderCreationMedia(root);
    notifyMediaChange(root);
  };

  const onCancel = (cancelEvent) => {
    if (cancelEvent?.pointerId != null && cancelEvent.pointerId !== pointerId) return;
    cleanup();
  };

  const onKeyDown = (keyEvent) => {
    if (keyEvent.key !== "Escape" || !dragging) return;
    keyEvent.preventDefault();
    keyEvent.stopImmediatePropagation();
    cleanup();
  };

  sourceEl?.addEventListener("dragstart", onDragStart, true);
  window.addEventListener("pointermove", onMove, true);
  window.addEventListener("pointerup", onUp, true);
  window.addEventListener("pointercancel", onCancel, true);
  window.addEventListener("blur", onCancel);
  window.addEventListener("keydown", onKeyDown, true);
}

function openFilePicker({ accept, multiple }, onFiles) {
  const input = document.createElement("input");
  input.type = "file";
  input.accept = accept;
  input.multiple = Boolean(multiple);
  input.hidden = true;
  input.addEventListener("change", () => {
    const files = [...(input.files || [])];
    input.remove();
    if (files.length) onFiles(files);
  });
  document.body.append(input);
  input.click();
}

function renderOverlayActions(root, item, { allowReorder, allowMention }) {
  // Canvas EditableReference corners: sort TL, replace BL, remove TR, @ BR.
  const bar = document.createElement("div");
  bar.className = "creation-media-actions";

  if (allowReorder) {
    const grip = document.createElement("button");
    grip.type = "button";
    grip.className = "creation-media-action creation-media-action--sort";
    grip.title = copy("creation.reorderHint", "Drag to reorder");
    grip.setAttribute("aria-label", copy("creation.reorder", "Reorder"));
    grip.textContent = "⠿";
    // Drag starts from the whole tile (Canvas); grip is affordance + keyboard only.
    grip.addEventListener("keydown", (event) => {
      const media = ensureMediaState(root);
      const same = media.items.filter((entry) => entry.kind === item.kind);
      const index = same.findIndex((entry) => entry.id === item.id);
      if (index < 0) return;
      if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
        if (index === 0) return;
        event.preventDefault();
        media.items = reorderItems(media.items, item.id, same[index - 1].id, false);
        renderCreationMedia(root);
        notifyMediaChange(root);
      }
      if (event.key === "ArrowRight" || event.key === "ArrowDown") {
        if (index >= same.length - 1) return;
        event.preventDefault();
        media.items = reorderItems(media.items, item.id, same[index + 1].id, true);
        renderCreationMedia(root);
        notifyMediaChange(root);
      }
    });
    bar.append(grip);
  }

  const replace = document.createElement("button");
  replace.type = "button";
  replace.className = "creation-media-action creation-media-action--replace";
  replace.title = copy("creation.replace", "Replace");
  replace.setAttribute("aria-label", copy("creation.replace", "Replace"));
  replace.textContent = "↻";
  replace.addEventListener("click", (event) => {
    event.preventDefault();
    event.stopPropagation();
    const accept =
      item.kind === "video"
        ? "video/*"
        : item.kind === "audio"
          ? "audio/*"
          : "image/*";
    openFilePicker({ accept, multiple: false }, (files) => {
      void replaceMediaItem(root, item.id, files[0], item.role);
    });
  });
  bar.append(replace);

  const remove = document.createElement("button");
  remove.type = "button";
  remove.className = "creation-media-action creation-media-action--remove";
  remove.title = copy("creation.remove", "Remove");
  const siblings = (root._creationState?.media?.items || []).filter((entry) => entry.kind === item.kind);
  const index = Math.max(1, siblings.indexOf(item) + 1);
  const itemName = hasMessage("motion.imageItem") && item.kind === "image"
    ? t("motion.imageItem", { index: new Intl.NumberFormat(language).format(index) })
    : (item.displayLabel || item.file?.name || item.kind);
  remove.setAttribute(
    "aria-label",
    hasMessage("motion.removeFile")
      ? t("motion.removeFile", { name: itemName })
      : copy("creation.removeNamed", `Remove ${itemName}`, { name: itemName }),
  );
  remove.textContent = "×";
  remove.addEventListener("click", (event) => {
    event.preventDefault();
    event.stopPropagation();
    removeMediaItem(root, item.id);
  });
  bar.append(remove);

  if (allowMention) {
    const at = document.createElement("button");
    at.type = "button";
    at.className = "creation-media-action creation-media-action--mention";
    at.title = copy("creation.mentionHint", "Insert @ mention");
    at.setAttribute("aria-label", copy("creation.mention", "Mention in prompt"));
    at.textContent = "@";
    at.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      mentionAssetFromStrip(root, item);
    });
    bar.append(at);
  }

  return bar;
}

function renderThumbTile(root, item, { allowReorder, allowMention }) {
  // Tile = cover only; name overlays the bottom strip inside the thumb.
  const tile = document.createElement("div");
  tile.className = "creation-media-tile";
  tile.dataset.kind = item.kind;
  tile.dataset.role = item.role || "";
  tile.dataset.mediaId = item.id;
  tile.dataset.mediaKind = item.kind;
  tile.dataset.referenceSortScope = item.kind;
  if (allowReorder) {
    tile.classList.add("creation-media-tile--sortable");
    // Canvas: pointerdown on the tile itself; replace/remove/@ are excluded inside.
    tile.addEventListener("pointerdown", (event) => {
      startPointerSort(root, event, item.id, item.kind);
    });
  }

  const wrap = document.createElement("div");
  wrap.className = "creation-media-thumb";

  if (item.kind === "image" && (item.previewUrl || item.file?.name || item.displayLabel)) {
    const img = document.createElement("img");
    if (canPreviewMedia(item)) img.src = item.previewUrl;
    img.alt =
      item.file?.name ||
      item.displayLabel ||
      copy("creation.referenceImage", "Reference image");
    wrap.append(img);
  } else if (item.kind === "video" && item.previewUrl) {
    const video = document.createElement("video");
    video.src = item.previewUrl;
    video.muted = true;
    video.playsInline = true;
    video.preload = "metadata";
    wrap.append(video);
  } else {
    const badge = document.createElement("span");
    badge.className = "creation-media-kind";
    badge.textContent = kindLabel(item.kind);
    wrap.append(badge);
  }

  const tag = document.createElement("span");
  tag.className = "creation-media-role";
  tag.textContent =
    roleLabel(item.role) || item.displayLabel || item.token || "";
  wrap.append(tag);

  if (item.progress != null && item.progress !== "") {
    const overlay = document.createElement("div");
    overlay.className = "creation-media-progress";
    const raw = Number(item.progress);
    const ratio = Number.isFinite(raw) ? (raw > 1 ? raw / 100 : raw) : 0;
    overlay.textContent = new Intl.NumberFormat(language, { style: "percent", maximumFractionDigits: 0 }).format(ratio);
    wrap.append(overlay);
  }

  wrap.append(renderOverlayActions(root, item, { allowReorder, allowMention }));

  tile.append(wrap);

  wrap.addEventListener("mouseenter", () => showPreview(item, wrap));
  wrap.addEventListener("mouseleave", hidePreview);
  wrap.addEventListener("focusin", () => showPreview(item, wrap));
  wrap.addEventListener("focusout", () => {
    setTimeout(() => {
      if (!wrap.contains(document.activeElement)) hidePreview();
    }, 0);
  });
  return tile;
}

function renderFrameSlot(root, slot, item, onPick) {
  const btn = document.createElement("div");
  btn.className = "creation-media-slot";
  btn.dataset.role = slot.role;
  if (item) {
    btn.classList.add("has-file");
    const tile = renderThumbTile(root, item, { allowReorder: false, allowMention: true });
    tile.classList.add("creation-media-tile--slot");
    btn.append(tile);
  } else {
    btn.classList.add("is-empty");
    const hit = document.createElement("button");
    hit.type = "button";
    hit.className = "creation-media-slot-hit";
    hit.setAttribute(
      "aria-label",
      copy("creation.addFrame", `Add ${slotFullLabel(slot)}`, {
        label: slotFullLabel(slot),
      }),
    );
    const label = document.createElement("span");
    label.className = "creation-media-slot-label";
    const lines = slotLines(slot);
    if (lines.length > 1) {
      label.replaceChildren(
        ...lines.map((line) => {
          const row = document.createElement("span");
          row.className = "creation-media-slot-label-line";
          row.textContent = line;
          return row;
        }),
      );
    } else {
      label.textContent = slotFullLabel(slot);
    }
    hit.append(label);
    hit.addEventListener("click", () => onPick(slot));
    btn.append(hit);
  }
  return btn;
}

export function removeMediaItem(root, id) {
  const media = ensureMediaState(root);
  media.items = media.items.filter((item) => {
    if (item.id !== id) return true;
    if (item.token) stripMentionToken(root, item.token);
    revokeItem(item);
    return false;
  });
  hidePreview();
  renderCreationMedia(root);
  notifyMediaChange(root);
}

export async function replaceMediaItem(root, id, file, slotRole) {
  if (!file) return;
  const media = ensureMediaState(root);
  const plan = media.plan;
  const kind = classifyFileKind(file);
  const existing = media.items.find((item) => item.id === id);
  if (!existing || !kind) {
    toast(copy("creation.unsupportedType", "Unsupported file type"));
    return;
  }
  if (kind !== existing.kind) {
    toast(
      copy("creation.replaceKindMismatch", `Replace must stay ${existing.kind}`, {
        kind: kindLabel(existing.kind),
      }),
    );
    return;
  }
  if (plan) {
    const others = media.items.filter((item) => item.id !== id);
    const result = await validateCreationMediaFile({
      file,
      kind,
      currentItems: others,
      limits: plan,
    });
    if (result.error) {
      toast(result.error);
      return;
    }
    existing.durationSeconds = result.durationSeconds;
    existing.width = result.width;
    existing.height = result.height;
    existing.fileSizeBytes = file.size;
  }
  revokeItem(existing);
  existing.file = file;
  existing.previewUrl =
    kind === "image" || kind === "video" ? URL.createObjectURL(file) : "";
  if (slotRole) existing.role = slotRole;
  renderCreationMedia(root);
  notifyMediaChange(root);
  if (plan) {
    // keep mention token stable
    refreshMentionChips(root);
  }
}

export function renderCreationMedia(root) {
  const host = root.querySelector("#creation-media");
  if (!host) return;
  const media = ensureMediaState(root);
  ensureMediaTokens(media.items);
  const plan = media.plan;
  host.replaceChildren();
  if (!plan || plan.layout === VideoUploadLayout.NONE || plan.maxTotal <= 0) {
    host.hidden = true;
    hidePreview();
    syncToolbarReferenceAdd(root);
    return;
  }
  host.hidden = false;

  const row = document.createElement("div");
  row.className = "creation-media-row";
  row.setAttribute("role", "group");
  row.setAttribute("aria-label", copy("creation.referenceMedia", "Reference media"));

  const remainingSlots = Math.max(0, plan.maxTotal - media.items.length);
  const openPicker = (accept, slotRole) => {
    // Canvas: multi-select for reference / omni; frame slots stay single-file.
    // Allow multi whenever more than one slot remains (fill in selection order).
    const allowMulti =
      !slotRole &&
      (plan.layout === VideoUploadLayout.REFERENCE_IMAGES ||
        plan.layout === VideoUploadLayout.OMNI_REFERENCE ||
        remainingSlots > 1);
    openFilePicker(
      {
        accept: accept || plan.accept,
        multiple: allowMulti,
      },
      (files) => {
        void addMediaFiles(root, files, { slotRole });
      },
    );
  };

  if (
    plan.layout === VideoUploadLayout.SINGLE_FRAME ||
    plan.layout === VideoUploadLayout.FIRST_END_FRAMES
  ) {
    for (const slot of plan.slots) {
      const item = media.items.find((entry) => entry.role === slot.role);
      row.append(
        renderFrameSlot(root, slot, item, () =>
          openPicker(plan.accept || "image/*", slot.role),
        ),
      );
    }
  } else {
    // Plugin home: local upload only — + opens the native file picker directly
    // (no secondary Upload-local popover; no Canvas board picker).
    // When the toolbar #reference-add exists, it is the single generic add
    // control in the established + → Skill → model order. Do not render a
    // second in-strip + for the same action.
    const toolbarAdd = root.querySelector("#reference-add");
    if (!toolbarAdd) {
      const isOmni = plan.layout === VideoUploadLayout.OMNI_REFERENCE;
      const addWrap = document.createElement("div");
      addWrap.className = "creation-media-add-wrap";
      const addBtn = document.createElement("button");
      addBtn.type = "button";
      addBtn.className = "creation-media-add";
      addBtn.setAttribute(
        "aria-label",
        isOmni
          ? copy("creation.uploadMedia", "Upload reference media")
          : copy("creation.uploadImage", "Upload reference image"),
      );
      addBtn.innerHTML =
        '<span class="creation-media-add-plus" aria-hidden="true">+</span>';
      addBtn.disabled = media.items.length >= plan.maxTotal;
      addBtn.addEventListener("click", () => {
        if (addBtn.disabled) return;
        openPicker(plan.accept);
      });
      addWrap.append(addBtn);
      row.append(addWrap);
    }

    // Canvas Omni: group image · video · audio; reorder within kind
    const order = ["image", "video", "audio"];
    const sorted = [...media.items].sort(
      (a, b) => order.indexOf(a.kind) - order.indexOf(b.kind),
    );
    for (const item of sorted) {
      const sameCount = media.items.filter((entry) => entry.kind === item.kind)
        .length;
      row.append(
        renderThumbTile(root, item, {
          allowReorder: sameCount > 1,
          allowMention: true,
        }),
      );
    }
  }

  if (!row.childElementCount) {
    host.hidden = true;
    syncToolbarReferenceAdd(root);
    return;
  }
  host.append(row);
  syncToolbarReferenceAdd(root);
}

function syncToolbarReferenceAdd(root) {
  const add = root.querySelector("#reference-add");
  const picker = root.querySelector("#reference-picker");
  const media = ensureMediaState(root);
  const plan = media.plan;
  const noPlan =
    !plan || plan.layout === VideoUploadLayout.NONE || plan.maxTotal <= 0;
  if (add) {
    add.hidden = noPlan;
    add.disabled = noPlan || media.items.length >= plan.maxTotal;
  }
  if (picker && plan?.accept) picker.setAttribute("accept", plan.accept);
}

export async function addMediaFiles(root, files, { slotRole } = {}) {
  const media = ensureMediaState(root);
  const plan = media.plan;
  if (!plan) return;
  const added = [];
  const incomingImages = [...(files || [])].filter((file) => classifyFileKind(file) === "image");
  const imageCap = plan.maxImages || plan.maxTotal;
  if (
    incomingImages.length &&
    Number.isFinite(imageCap) &&
    media.items.filter((item) => item.kind === "image").length + incomingImages.length > imageCap
  ) {
    toast(copy("composer.creation.referenceLimit", `Images cannot exceed ${imageCap}`, { max: imageCap }));
    return;
  }
  const isFrameLayout =
    plan.layout === VideoUploadLayout.SINGLE_FRAME ||
    plan.layout === VideoUploadLayout.FIRST_END_FRAMES;

  for (const file of files) {
    const kind = classifyFileKind(file);
    if (!kind) {
      toast(copy("composer.creation.invalidImage", copy("creation.unsupportedType", "Unsupported file type")));
      continue;
    }

    let role = slotRole || "reference";
    let itemsForValidation = media.items;
    if (isFrameLayout) {
      if (kind !== "image") {
        toast(copy("creation.framesImagesOnly", "This model only accepts images for frames"));
        continue;
      }
      role =
        slotRole ||
        plan.slots.find((slot) => !media.items.some((item) => item.role === slot.role))
          ?.role;
      if (!role) {
        toast(copy("creation.framesFull", "Frame slots are full"));
        continue;
      }
      // Replacing a filled frame slot: exclude the previous occupant from counts.
      itemsForValidation = media.items.filter((item) => item.role !== role);
    }

    const result = await validateCreationMediaFile({
      file,
      kind,
      currentItems: itemsForValidation,
      limits: plan,
    });
    if (result.error) {
      toast(result.error);
      continue;
    }
    if (isFrameLayout) {
      media.items = media.items.filter((item) => {
        if (item.role !== role) return true;
        if (item.token) stripMentionToken(root, item.token);
        revokeItem(item);
        return false;
      });
    }

    const tokenMeta = nextToken(root, kind);
    const previewUrl =
      kind === "image" || kind === "video" ? URL.createObjectURL(file) : "";
    const item = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      kind,
      role,
      file,
      previewUrl,
      fileSizeBytes: file.size,
      durationSeconds: result.durationSeconds,
      width: result.width,
      height: result.height,
      ...tokenMeta,
      displayLabel: file.name || tokenMeta.displayLabel,
    };
    const prepare = window.topviewHomeServices?.prepareReference;
    if (typeof prepare === "function") {
      item.progress = 0;
      item.pending = true;
      item.status = "uploading";
      media.items.push(item);
      added.push(item);
      renderCreationMedia(root);
      notifyMediaChange(root);
      try {
        await prepare(file, (value) => {
          const n = Number(value);
          item.progress = Number.isFinite(n) ? n : 0;
          renderCreationMedia(root);
        });
        item.progress = null;
        item.pending = false;
        item.status = "ready";
        renderCreationMedia(root);
        notifyMediaChange(root);
      } catch (error) {
        media.items = media.items.filter((entry) => entry !== item);
        added.pop();
        item.pending = false;
        item.status = "error";
        revokeItem(item);
        toast(localizeHomeError(error, { fallback: "errors.uploadFailed", scope: "prepare-reference" }));
        renderCreationMedia(root);
        notifyMediaChange(root);
        continue;
      }
    } else {
      item.pending = false;
      item.status = "ready";
      media.items.push(item);
      added.push(item);
    }
  }
  renderCreationMedia(root);
  for (const item of added) appendMentionToken(root, item);
  notifyMediaChange(root);
}

/**
 * Apply a media plan after Canvas-style compatibility check.
 * Incompatible → toast, keep previous plan/items, return false (caller reverts UI state).
 * Compatible → update plan, keep media (normalize frame roles), never silent-drop.
 */
export function applyCreationMediaPlan(root, model, { videoToolTab } = {}) {
  const s = root._creationState;
  if (!s) return true;
  const media = ensureMediaState(root);
  const tab = videoToolTab ?? s.videoToolTab;
  const targetPlan = resolveMediaPlan(s.mode, model, { videoToolTab: tab });
  const currentLayout = media.plan?.layout || VideoUploadLayout.NONE;
  const items = media.items || [];

  // Image mode: Canvas keeps references even when the new cap is lower.
  if (s.mode === "image") {
    media.plan = targetPlan;
    renderCreationMedia(root);
    notifyMediaChange(root);
    return true;
  }

  if (items.length > 0) {
    const result = validateCreationMediaForTarget({
      currentLayout,
      targetPlan,
      items,
    });
    if (!result.compatible) {
      toast(
        formatModelSwitchIncompatible(
          model?.label || model?.name || model?.id || "",
          result.reason,
        ),
      );
      return false;
    }
  }

  media.plan = targetPlan;
  media.items = normalizeItemsForPlan(items, targetPlan);
  renderCreationMedia(root);
  notifyMediaChange(root);
  return true;
}

/** @deprecated Prefer applyCreationMediaPlan — kept for call sites that force-refresh plan. */
export function syncCreationMedia(root, model) {
  applyCreationMediaPlan(root, model);
}

export function getCreationMediaFiles(root) {
  const media = root._creationState?.media;
  return (media?.items || []).map((item) => item.file).filter(Boolean);
}

export function getCreationMediaItems(root) {
  return ensureMediaTokens([...(root._creationState?.media?.items || [])]);
}

export function getPrimaryVideoDurationSeconds(root) {
  const video = (root._creationState?.media?.items || []).find(
    (item) => item.kind === "video",
  );
  if (!video) return null;
  if (typeof video.durationSeconds === "number" && video.durationSeconds > 0) {
    return video.durationSeconds;
  }
  return null;
}

export function probeVideoDurations(root) {
  const media = ensureMediaState(root);
  for (const item of media.items) {
    if (item.kind !== "video" || !item.previewUrl) continue;
    if (typeof item.durationSeconds === "number" && item.durationSeconds > 0) continue;
    const el = document.createElement("video");
    el.preload = "metadata";
    el.src = item.previewUrl;
    el.addEventListener("loadedmetadata", () => {
      if (Number.isFinite(el.duration) && el.duration > 0) {
        item.durationSeconds = el.duration;
        root.dispatchEvent(new CustomEvent("creation-media-change", { bubbles: true }));
      }
    });
  }
}

export function clearCreationMedia(root) {
  clearMedia(root, { keepCompatible: false });
  renderCreationMedia(root);
  notifyMediaChange(root);
}

export function bindCreationMedia(root) {
  const host = root.querySelector("#creation-media");
  if (!host || host.dataset.bound === "1") return;
  host.dataset.bound = "1";

  host.addEventListener("dragover", (event) => {
    event.preventDefault();
    host.classList.add("is-drop");
  });
  host.addEventListener("dragleave", () => host.classList.remove("is-drop"));
  host.addEventListener("drop", (event) => {
    event.preventDefault();
    host.classList.remove("is-drop");
    const files = [...(event.dataTransfer?.files || [])];
    if (files.length) void addMediaFiles(root, files);
  });
  document.addEventListener("pointerdown", (event) => {
    if (!event.target.closest?.("#creation-media-preview") &&
        !event.target.closest?.(".creation-media-thumb")) {
      hidePreview();
    }
  });
}
