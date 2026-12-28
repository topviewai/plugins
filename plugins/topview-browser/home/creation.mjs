import { toast } from "./toast.mjs";
import { cachedPublicSkills, preloadPublicSkills, publicSkills, publicModels } from "./public-library.mjs";
import { language, t, localeReady } from "./locale.mjs";
import { homeError, localizeHomeError } from "./errors.mjs";
import { hasLiveCreationCatalog, isCatalogReady, refreshLiveCatalog } from "./creation-models.mjs";
import { bindCreationPrompt, syncMode, syncSubmitEnabled } from "./creation-prompt.mjs";
import { getCreationPromptText, setCreationPromptText } from "./creation-mention.mjs";
import { addMediaFiles, getCreationMediaItems } from "./creation-media.mjs";
import { skillDisplayLabel } from "./skill-label.mjs";

await localeReady;

const el = id => document.getElementById(id);
const service = () => window.topviewHomeServices;
const form = el("creation-box");
const copy = key => t("composer.creation." + key);
const number = value => new Intl.NumberFormat(language).format(value);

document.addEventListener("pointerdown", () => { document.documentElement.dataset.homeFocusModality = "pointer"; }, { capture: true, passive: true });
document.addEventListener("keydown", event => { if (["Tab", "ArrowDown", "ArrowUp", "Home", "End", "Enter", " ", "Escape"].includes(event.key)) document.documentElement.dataset.homeFocusModality = "keyboard"; }, true);

const skillDialog = el("creation-skills"), skillTrigger = el("creation-skill");
const skillSearch = skillDialog.querySelector("input");
const results = skillDialog.querySelector(".skill-results");
let selectedSkill, skillSource, skillRequest = 0;
let skills = cachedPublicSkills().filter(validSkill);
let skillsLoading = false;

function validSkill(item) {
  return typeof item?.skillName === "string" && Boolean(item.skillName.trim() && item.id);
}

function skillCoverSources(item) {
  return [...new Set([item.compressedCoverUrl, item.coverImageUrl])]
    .filter(source => typeof source === "string" && /^https:\/\//.test(source));
}

function loadSkillCover(item, image = new Image()) {
  const sources = skillCoverSources(item);
  function next() {
    if (!sources.length) return;
    image.src = sources.shift();
  }
  image.addEventListener("error", next);
  next();
}

function skillPlaceholder(className) {
  const block = document.createElement("span");
  block.className = className;
  block.setAttribute("aria-hidden", "true");
  return block;
}

function promptFocus() {
  (el("creation-prompt-input") || el("creation-text"))?.focus?.();
}

function unnamedSkillLabel() {
  const key = "composer.creation.unnamedSkill";
  const value = t(key);
  return !value || value === key ? "Unnamed skill" : value;
}

function selectSkill(item) {
  selectedSkill = item;
  if (!skillTrigger) return;
  const label = skillTrigger.querySelector("span");
  const cluster = document.getElementById("creation-skill-cluster") || skillTrigger.parentElement;
  const clear = document.getElementById("creation-skill-clear");
  if (label) {
    label.textContent = item ? skillDisplayLabel(item, unnamedSkillLabel()) : copy("skill");
  }
  const has = Boolean(item);
  skillTrigger.classList.toggle("has-skill", has);
  cluster?.classList.toggle("has-skill", has);
  if (clear) {
    clear.hidden = !has;
    clear.setAttribute("aria-label", copy("removeSkill"));
    clear.setAttribute("title", copy("removeSkill"));
  }
}

function button(label, text, cls, action) {
  const b = document.createElement("button");
  b.type = "button"; b.className = cls; b.title = label; b.setAttribute("aria-label",label);
  b.textContent = text; b.onclick = action;
  return b;
}

function drawSkills() {
  const query = skillSearch.value.trim().toLocaleLowerCase();
  results.replaceChildren();
  if (!skills.length && skillsLoading) {
    results.dataset.state = "loading";
    for (let i = 0; i < 8; i++) {
      const card = skillPlaceholder("skill-card skill-skeleton");
      card.append(skillPlaceholder("skill-cover"), skillPlaceholder("skill-title-placeholder"), skillPlaceholder("skill-text-placeholder"));
      results.append(card);
    }
    return;
  }
  const category = skillDialog.querySelector("select").value;
  const matches = skills.filter(item => category === "all" || (category === "other" ? !item.tags?.some(tag => ["marketing","film"].includes(tag)) : item.tags?.includes(category))).filter(item => [item.name,item.skillName,item.description].some(text => text?.toLocaleLowerCase().includes(query)));
  for (const item of matches) {
    const option = button(skillDisplayLabel(item, unnamedSkillLabel()),"","skill-card",() => {
      selectSkill(item); skillDialog.close(); promptFocus();
    });
    const current = Boolean(selectedSkill && String(item.id) === String(selectedSkill.id));
    option.setAttribute("aria-pressed",String(current));
    if (current) {
      const mark = document.createElement("span");
      mark.className = "skill-current-mark"; mark.setAttribute("aria-hidden","true"); mark.textContent = "✓";
      option.append(mark);
    }
    const cover = skillPlaceholder("skill-cover");
    const img = document.createElement("img");
    img.alt = "";
    img.loading = "lazy";
    img.addEventListener("load", () => cover.classList.add("has-cover"));
    cover.append(img);
    loadSkillCover(item, img);
    const title = document.createElement("span");
    title.className = "skill-card-title";
    title.textContent = skillDisplayLabel(item, unnamedSkillLabel());
    option.append(cover, title);
    if (item.description?.trim()) {
      const detail = document.createElement("small");
      detail.textContent = item.description;
      option.append(detail);
    } else {
      option.append(skillPlaceholder("skill-text-placeholder"));
    }
    results.append(option);
  }
  results.dataset.state = matches.length ? "ready" : "empty";
  if (!matches.length) results.append(copy(skillsLoading ? "loadingSkills" : "noSkills"));
}


const skillClear = document.getElementById("creation-skill-clear");
if (skillClear && !skillClear.dataset.bound) {
  skillClear.dataset.bound = "1";
  skillClear.addEventListener("click", (event) => {
    event.preventDefault();
    event.stopPropagation();
    selectSkill(null);
    if (skillDialog.open) drawSkills();
    promptFocus();
  });
}

async function loadOpenSkillLibrary() {
  const host = service(), request = ++skillRequest;
  if (skillSource !== host) selectSkill(null);
  skillSource = host;
  skillSearch.value = "";
  skillSearch.placeholder = copy("searchSkills");
  syncSkillExpanded();
  skillSearch.focus();
  skillsLoading = true;
  drawSkills();
  try {
    const items = await publicSkills();
    if (request !== skillRequest) return;
    skills = items.filter(validSkill);
    skillsLoading = false;
    drawSkills();
  } catch (error) {
    if (request === skillRequest) {
      skillsLoading = false;
      if (skills.length) drawSkills();
      else {
        results.dataset.state = "error";
        results.textContent = localizeHomeError(error, { fallback: "composer.creation.skillsFailed", scope: "creation-skills" });
      }
    }
  }
}
function openSkillLibrary() {
  if (skillDialog.open) return void loadOpenSkillLibrary();
  skillDialog.showModal();
}
if (skillTrigger) skillTrigger.onclick = () => openSkillLibrary();

function warmSkillLibrary() {
  preloadPublicSkills().then(({ items }) => {
    if (skills.length <= 20) skills = items.slice(0, 20).filter(validSkill);
    if (skillDialog.open && skillsLoading) drawSkills();
    for (const item of items.slice(0, 20).filter(validSkill)) {
      const image = new Image();
      image.fetchPriority = "low";
      loadSkillCover(item, image);
    }
  }).catch(() => {});
}
if (typeof requestIdleCallback === "function") requestIdleCallback(warmSkillLibrary, { timeout: 1000 });
else setTimeout(warmSkillLibrary, 0);

skillSearch.oninput = drawSkills;
skillDialog.querySelector("select").onchange = drawSkills;
function syncSkillExpanded() {
  skillTrigger?.setAttribute("aria-expanded", skillDialog.open ? "true" : "false");
}
skillDialog.querySelector("[data-close]").onclick = () => skillDialog.close();
skillDialog.addEventListener("close", syncSkillExpanded);
skillDialog.addEventListener("cancel", syncSkillExpanded);
skillDialog.addEventListener("toggle", (event) => {
  syncSkillExpanded();
  if (event.newState === "open") void loadOpenSkillLibrary();
});

const modelSelect = el("creation-model");
// Enhance the model and ratio/resolution controls; native selects remain the value source and fallback.
let activeParameterMenu;
function closeParameterMenu(restoreFocus = false) {
  const current = activeParameterMenu;
  if (!current) return;
  activeParameterMenu = null;
  if (current.menu.matches(":popover-open")) current.menu.hidePopover();
  current.trigger.setAttribute("aria-expanded", "false");
  if (restoreFocus && current.trigger.isConnected) current.trigger.focus();
}
function positionParameterMenu() {
  if (!activeParameterMenu) return;
  const { menu, trigger } = activeParameterMenu;
  if (!trigger.isConnected || trigger.disabled) { closeParameterMenu(); return; }
  const anchor = trigger.getBoundingClientRect(), edge = 8, gap = 6;
  const width = document.documentElement.clientWidth, height = window.innerHeight;
  const availableWidth = Math.max(0, width - edge * 2);
  const isModelMenu = menu.dataset.parameter === "model";
  menu.style.width = isModelMenu ? "max-content" : Math.min(184, availableWidth) + "px";
  menu.style.minWidth = isModelMenu ? Math.min(anchor.width, availableWidth) + "px" : "";
  menu.style.maxHeight = "280px";
  const wanted = Math.min(menu.scrollHeight + 2, 280);
  const below = Math.max(0, height - anchor.bottom - edge - gap), above = Math.max(0, anchor.top - edge - gap);
  const up = below < wanted && above > below;
  const available = Math.min(280, up ? above : below);
  menu.style.maxHeight = available + "px";
  const start = getComputedStyle(trigger).direction === "rtl" ? anchor.right - menu.offsetWidth : anchor.left;
  menu.style.left = Math.max(edge, Math.min(start, width - menu.offsetWidth - edge)) + "px";
  menu.style.top = Math.max(edge, up ? anchor.top - gap - Math.min(wanted, available) : anchor.bottom + gap) + "px";
}
window.addEventListener("resize", positionParameterMenu);
window.addEventListener("scroll", event => {
  if (activeParameterMenu && !activeParameterMenu.menu.contains(event.target)) positionParameterMenu();
}, true);
function parameterControl(select, { showCheck = true } = {}) {
  if ((select !== modelSelect && !["aspectRatio", "resolution", "duration", "skillCategory"].includes(select.name)) || typeof HTMLElement.prototype.showPopover !== "function") return select;
  const wrapper = document.createElement("span"), trigger = document.createElement("button"), menu = document.createElement("div");
  const key = select === modelSelect ? "model" : select.name;
  const sizeLabels = key === "skillCategory" ? document.createElement("span") : null;
  if (sizeLabels) {
    sizeLabels.className = "skill-category-size";
    sizeLabels.setAttribute("aria-hidden", "true");
    wrapper.append(sizeLabels);
  }
  wrapper.className = "creation-parameter";
  wrapper.dataset.parameter = key;
  trigger.type = "button"; trigger.className = "creation-parameter-trigger";
  menu.id = "creation-parameter-" + key; menu.className = "creation-parameter-menu";
  menu.dataset.parameter = key; menu.popover = "auto"; menu.setAttribute("role", "listbox");
  menu.setAttribute("aria-label", select.getAttribute("aria-label"));
  trigger.setAttribute("aria-haspopup", "listbox"); trigger.setAttribute("aria-controls", menu.id); trigger.setAttribute("aria-expanded", "false");
  select.hidden = true;
  const sync = () => {
    trigger.disabled = select.disabled;
    const value = select.selectedOptions[0]?.textContent || "";
    trigger.textContent = value;
    trigger.setAttribute("aria-label", select.getAttribute("aria-label") + ": " + value);
    for (const option of menu.children) option.setAttribute("aria-selected", String(Number(option.dataset.index) === select.selectedIndex));
  };
  const focusOption = index => {
    const options = [...menu.children].filter(option => option.getAttribute("aria-disabled") !== "true");
    if (!options.length) return;
    const target = options[Math.max(0, Math.min(index, options.length - 1))];
    target.focus({ preventScroll: true }); target.scrollIntoView({ block: "nearest", inline: "nearest" });
  };
  const open = () => {
    if (trigger.disabled || form.inert) return;
    if (activeParameterMenu?.menu === menu) { closeParameterMenu(true); return; }
    closeParameterMenu(); sync();
    activeParameterMenu = { menu, trigger };
    menu.showPopover({ source: trigger }); trigger.setAttribute("aria-expanded", "true");
    positionParameterMenu();
    const selected = [...menu.children].filter(option => option.getAttribute("aria-disabled") !== "true").findIndex(option => option.getAttribute("aria-selected") === "true");
    focusOption(Math.max(0, selected));
  };
  const draw = () => {
    menu.replaceChildren();
    sizeLabels?.replaceChildren();
    [...select.options].forEach((native, index) => {
      if (sizeLabels) {
        const sizingLabel = document.createElement("span");
        sizingLabel.textContent = native.label;
        sizeLabels.append(sizingLabel);
      }
      const option = document.createElement("div"), label = document.createElement("span");
      option.id = menu.id + "-" + index; option.dataset.index = String(index); option.tabIndex = -1;
      option.setAttribute("role", "option"); option.setAttribute("aria-disabled", String(native.disabled));
      if (select.name === "aspectRatio") {
        const glyph = document.createElement("span"); glyph.className = "parameter-ratio-glyph"; glyph.setAttribute("aria-hidden", "true");
        const match = native.value.match(/^(\d+(?:\.\d+)?):(\d+(?:\.\d+)?)$/);
        if (match && Number(match[1]) > 0 && Number(match[2]) > 0) {
          const ratio = Number(match[1]) / Number(match[2]);
          glyph.style.width = Math.min(18, 18 * ratio) + "px"; glyph.style.height = Math.min(18, 18 / ratio) + "px";
        } else if (["auto", "adaptive"].includes(native.value.trim().toLowerCase())) glyph.classList.add("is-auto");
        else glyph.classList.add("is-unspecified");
        const slot = document.createElement("span"); slot.className = "parameter-ratio-slot"; slot.setAttribute("aria-hidden", "true"); slot.append(glyph); option.append(slot);
      }
      label.className = "parameter-option-label"; label.textContent = native.textContent;
      option.append(label);
      if (showCheck) {
        const mark = document.createElement("span");
        mark.className = "parameter-option-check";
        mark.textContent = "✓";
        mark.setAttribute("aria-hidden", "true");
        option.append(mark);
      }
      option.addEventListener("click", event => {
        if (native.disabled || select.disabled || form.inert) return;
        const changed = select.selectedIndex !== index;
        select.selectedIndex = index; sync(); closeParameterMenu(event.detail === 0);
        if (changed) select.dispatchEvent(new Event("change", { bubbles: true }));
      });
      menu.append(option);
    });
    sync();
  };
  trigger.addEventListener("click", open);
  trigger.addEventListener("keydown", event => {
    if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
    event.preventDefault(); if (activeParameterMenu?.menu !== menu) open();
    if (event.key === "Home") focusOption(0);
    if (event.key === "End") focusOption(menu.children.length - 1);
  });
  menu.addEventListener("keydown", event => {
    if (event.key === "Escape") { event.preventDefault(); event.stopPropagation(); closeParameterMenu(true); return; }
    if (event.key === "Tab") { closeParameterMenu(true); return; }
    const options = [...menu.children].filter(option => option.getAttribute("aria-disabled") !== "true");
    const index = options.indexOf(document.activeElement);
    if (["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) {
      event.preventDefault();
      focusOption(event.key === "Home" ? 0 : event.key === "End" ? options.length - 1 : index + (event.key === "ArrowDown" ? 1 : -1));
    } else if (event.key === "Enter" || event.key === " ") { event.preventDefault(); document.activeElement?.click(); }
  });
  menu.addEventListener("beforetoggle", event => {
    if (event.newState === "closed") {
      trigger.setAttribute("aria-expanded", "false");
      if (activeParameterMenu?.menu === menu) activeParameterMenu = null;
    }
  });
  select.addEventListener("change", sync);
  new MutationObserver(() => { draw(); if (select.disabled && activeParameterMenu?.menu === menu) closeParameterMenu(); }).observe(select, { attributes: true, childList: true, subtree: true, characterData: true, attributeFilter: ["disabled", "label", "aria-label", "selected", "value"] });
  select.before(wrapper);
  wrapper.append(select, trigger, menu); draw();
  return wrapper;
}

parameterControl(skillDialog.querySelector("select"), { showCheck: false });

function fillHiddenModelSelect(models, selectedId) {
  const select = el("creation-model");
  if (!select) return;
  const list = Array.isArray(models) ? models : [];
  select.replaceChildren(...list.map(m => new Option(m.label || m.displayName || m.id, m.id || m.submitModel)));
  select.value = selectedId || select.value || list[0]?.id || "";
  select.disabled = !list.length;
}

function syncLegacyPrompt(event) {
  const textarea = el("creation-text");
  if (!textarea || !form) return;
  if (event?.target === textarea) return;
  textarea.value = getCreationPromptText(form);
}

async function load() {
  const retry = el("creation-retry");
  if (retry) retry.hidden = true;
  if (form) syncSubmitEnabled(form);
  const result = await refreshLiveCatalog({
    fetchPublicModels: publicModels,
  });
  if (result.stale) return;
  if (result.ready) {
    if (retry) retry.hidden = true;
    if (form) {
      await syncMode(form, form.dataset.mode || "image");
      fillHiddenModelSelect(form._creationState?.allModels || [], form._creationState?.modelId);
      syncSubmitEnabled(form);
    }
    return;
  }
  toast(localizeHomeError(result.error, { fallback: "composer.creation.modelsFailed", scope: "creation-models" }));
  if (retry) retry.hidden = false;
  if (form) syncSubmitEnabled(form);
}

if (form) {
  bindCreationPrompt(form);
  form.getSelectedSkill = () => (selectedSkill && skillSource === service() ? selectedSkill : null);
  form.addEventListener("creation-models-status", event => {
    const count = Number(event.detail?.count) || 0;
    const retry = el("creation-retry");
    if (retry && isCatalogReady() && hasLiveCreationCatalog() && count) retry.hidden = true;
    const models = event.detail?.mode === "video" ? undefined : undefined;
    fillHiddenModelSelect(form._creationState?.allModels || [], form._creationState?.modelId);
  });
  form.addEventListener("creation-prompt-change", syncLegacyPrompt);
  form.addEventListener("input", syncLegacyPrompt, true);
  const legacy = el("creation-text");
  if (legacy) {
    const syncEditorFromLegacy = () => {
      setCreationPromptText(form, legacy.value);
      form.dispatchEvent(new CustomEvent("creation-prompt-change", { bubbles: true }));
    };
    legacy.addEventListener("input", syncEditorFromLegacy);
    legacy.addEventListener("change", syncEditorFromLegacy);
  }
  const picker = el("reference-picker");
  if (picker) {
    picker.onchange = async () => {
      const files = [...picker.files];
      picker.value = "";
      if (files.length) await addMediaFiles(form, files);
    };
  }
}

el("creation-retry").onclick = load;
window.addEventListener("topview:services-ready", () => { load(); });

for (const [selector, name] of [["#canvas-open", "Canvas"], ["#drama-studio-start", "Drama Studio"], ["#anime-studio-open", "Anime Studio"], ["#motion-open", "Motion Studio"], ["#avatar-open", "Avatar"], ["[data-board-entry=projects]", "Board"]]) {
  document.querySelector(selector)?.setAttribute("aria-label", t("composer.creation.openStudio", { name }));
}

load();
