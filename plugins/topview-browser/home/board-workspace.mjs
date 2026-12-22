import { createTaskNavigator } from "./board-navigation.mjs";
import { t, hasMessage, localeReady, language } from "./locale.mjs";
import { requestOpenStudioInCodexBrowser, openBoardProjectInHost } from "./codex-browser-open.mjs";
import { mountBoardLibrary } from "./board-library.mjs";
import {
  tools,
  outputs,
  pageItems,
  httpsUrl,
  quoteRequest,
  creationOutcome,
  originalForm,
  referenceLimit,
} from "./board-model.mjs";
import {
  createScrollPager,
  buildAssetNavContext,
  mergeLoadedTaskStatuses,
  hasRunningTasks,
  statusPollPageCount,
  maxTaskCreatedAtMs,
  selectNewExternalRows,
} from "./board-scroll.mjs";
import {
  closeBoardCardActionMenu,
  createBoardCardActions,
} from "./board-card-actions.mjs";

const dialog = document.createElement("main");
dialog.className = "board-dialog board-page";
dialog.hidden = true;
dialog.setAttribute("aria-labelledby", "bw-title");
dialog.innerHTML = `
<header class="board-page-header"><div class="board-breadcrumb"><button id="bw-close" data-i18n="workbench.back" aria-label="Back to homepage">← Home</button><span aria-hidden="true">/</span><button type="button" id="bw-switch" aria-haspopup="true" aria-expanded="false" aria-controls="bw-picker" data-i18n-attrs="aria-label:board.switch"><span id="bw-title">Boards</span><svg class="board-switch-chevron" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button></div>
  <nav id="bw-tabs" class="board-tabs" hidden aria-label="Board"><div class="board-tab-bar" role="presentation"><button id="bw-assets-tab" data-i18n="board.assets">Assets & tasks</button><button id="bw-folders-tab" data-i18n="studios.folders">Folders</button><button id="bw-inspiration-tab" data-i18n="studios.inspiration">Inspiration</button><button id="bw-documents-tab" data-i18n="studios.documents">Documents</button></div><button id="bw-create-tab" class="board-primary" data-i18n="board.create">Create</button></nav></header>
<p role="status" id="bw-notice"></p>
<button id="bw-reconnect" hidden>Reconnect to this Board</button>
<section id="bw-receipt" hidden></section>
<section id="bw-picker" class="board-picker" hidden aria-label="Boards">
  <form id="bw-find" class="board-find"><label for="bw-query" data-i18n="board.findBoard">Find a Board</label><input id="bw-query" type="search" maxlength="200" autocomplete="off"><button data-i18n="studios.search">Search</button></form>
  <form id="bw-new" class="board-row"><label><span data-i18n="studios.name">Name</span> <input id="bw-name" maxlength="200" required></label><button data-i18n="projects.newBoard">Create Board</button></form>
  <div class="board-scroll" id="bw-board-scroll"><div class="board-grid" id="bw-boards"></div><div id="bw-board-status" class="board-scroll-status" hidden></div><div id="bw-board-sentinel" class="board-scroll-sentinel" tabindex="-1" aria-hidden="true"></div></div>
</section>
<section id="bw-space" hidden>
  <form id="bw-rename-form" class="board-row" hidden>
    <label>Board name <input id="bw-board-name" maxlength="200" required></label><button>Save name</button><button id="bw-cancel-rename" type="button">Cancel</button>
  </form>
  <section id="bw-library" hidden></section>
  <section id="bw-assets">
    <div class="board-assets-heading"><h2 data-i18n="board.assets">Assets & tasks</h2><span id="bw-total"></span></div>
    <form id="bw-filter" class="board-row"><label><span data-i18n="board.findAsset">Find an asset</span> <input id="bw-task-query" type="search"></label><label><span data-i18n="studios.media">Media</span> <select id="bw-media"><option value="" data-i18n="board.allMedia">All</option><option value="image" data-i18n="composer.creation.image">Images</option><option value="video" data-i18n="composer.creation.video">Videos</option></select></label><button data-i18n="projects.reload">Refresh</button></form>
    <div class="board-scroll" id="bw-task-scroll"><div class="board-grid" id="bw-tasks"></div><div id="bw-task-status" class="board-scroll-status" hidden></div><div id="bw-task-sentinel" class="board-scroll-sentinel" tabindex="-1" aria-hidden="true"></div></div>

  </section>
  <section id="bw-create" hidden>
    <form id="bw-form">
      <div class="board-row"><label>Tool <select id="bw-tool"></select></label><label>Model <select id="bw-model"></select></label></div>
      <label>Prompt <textarea id="bw-prompt" maxlength="16000"></textarea></label>
      <div id="bw-parameters" class="board-row"></div>
      <section><h3>References</h3><div id="bw-selected"></div><div class="board-row"><button type="button" id="bw-pick-ref">Select Board assets</button><label>Upload image or video <input id="bw-file" type="file" accept="image/jpeg,image/png,image/webp,video/mp4,video/quicktime"></label></div></section>
      <div class="board-actions"><button class="board-primary" id="bw-quote">Get quote</button><button type="button" id="bw-draft">Continue in Agent</button></div>
    </form>
    <p id="bw-estimate"></p><button id="bw-submit" class="board-primary" hidden>Confirm generation</button>
  </section>
</section>
<dialog id="bw-asset-dialog" class="board-asset-dialog" aria-labelledby="bw-detail-title"><header class="board-detail-header"><span id="bw-position"></span><button id="bw-detail-fit" hidden data-i18n-attrs="aria-label:board.fit" aria-label="Fit preview">↙</button><button id="bw-detail-close" data-i18n-attrs="aria-label:projectOpen.close" aria-label="Close">×</button></header><div class="board-detail-layout"><section class="board-detail-stage"><button id="bw-detail-prev" data-i18n-attrs="aria-label:studios.previous" aria-label="Previous">‹</button><div id="bw-detail-media"></div><button id="bw-detail-next" data-i18n-attrs="aria-label:studios.next" aria-label="Next">›</button></section><section id="bw-detail" aria-live="polite"></section></div></dialog>`;
document.body.append(dialog);
const get = (id) => dialog.querySelector("#bw-" + id);
const service = () => window.topviewHomeServices;
const copy = (key, fallback, values = {}) => hasMessage(key) ? t(key, values) : fallback.replace(/\{\{(\w+)\}\}/g, (_, k) => String(values[k] ?? ""));
const detailDialog = get("asset-dialog");
const uiStates = new Map(); // In-memory UI state only; never persist grants, quotes or media URLs.
let homeSnapshot = null, pageTrigger = null, detailTrigger = null, detailScroll = 0;
let assetContext = null, navigating = false, detailOverflow = "";
const taskNavigator = createTaskNavigator(async (context) => {
  const {cursor: ignored, ...folder} = context.folder || {};
  return context.folder
    ? call("folderTasks", {...folder, ...(context.cursor ? {cursor: context.cursor} : {}), pageSize: 24,
        ...(context.query ? {search: context.query} : {}), ...(context.mediaType ? {mediaType: context.mediaType} : {})})
    : call("tasks", {pageNo: context.pageNo, name: context.query, mediaType: context.mediaType});
});
function localizeBoard() {
  for (const node of dialog.querySelectorAll("[data-i18n]")) {
    if (hasMessage(node.dataset.i18n)) node.textContent = t(node.dataset.i18n);
  }
  for (const node of dialog.querySelectorAll("[data-i18n-attrs]"))
    for (const pair of node.dataset.i18nAttrs.split(";")) {
      const [attr, key] = pair.split(":"); if (hasMessage(key)) node.setAttribute(attr, t(key));
    }
}
localeReady.then(localizeBoard);
function pauseDetail() {
  for (const media of get("detail-media").querySelectorAll("video,audio")) media.pause();
}
function closeDetail({restoreFocus = true} = {}) {
  ++detailRequest; detailTarget = null; pauseDetail();
  const wasOpen=detailDialog.open;
  if (wasOpen) {detailDialog.close();document.body.style.overflow=detailOverflow;}
  detailDialog.classList.remove("board-detail-enlarged");
  get("detail-fit").hidden=true;
  currentTask = null; focusedOutput = null; unavailableOutput = null; taskNavigator.reset(null);
  if (restoreFocus && !dialog.hidden) {
    window.scrollTo(0, detailScroll);
    (detailTrigger?.isConnected && detailTrigger!==document.body && !detailDialog.contains(detailTrigger) ? detailTrigger : get("tasks")).focus({preventScroll:true});
  }
}
function updateDetailNavigation() {
  get("detail-prev").disabled = navigating || !taskNavigator.available(-1);
  get("detail-next").disabled = navigating || !taskNavigator.available(1);
}
function snapshotBoard() {
  if (!grant) return;
  uiStates.delete(grant.board.boardId);
  uiStates.set(grant.board.boardId, {query:get("task-query").value, media:get("media").value,
    page:taskPage, scroll:window.scrollY, library:library.snapshot(), form:!get("create").hidden,
    draft:{taskType:get("tool").value,model:currentModel()?.submitModel,prompt:get("prompt").value,
      ...formValues(),inputImages:[...selected.keys()].map(boardOutputId=>({boardOutputId}))}});
  while (uiStates.size > 8) uiStates.delete(uiStates.keys().next().value);
}
function dismissPicker({focus = true} = {}) {
  get("picker").hidden = true; get("switch").setAttribute("aria-expanded","false");
  dialog.classList.remove("board-switching");
  if (grant) {get("space").hidden = false; get("tabs").hidden = false; get("title").textContent = grant.board.name || "Board";}
  if (focus) get("switch").focus();
}
function startRename() {
  if (!grant || !writable()) return;
  dismissPicker({focus:false});
  get("board-name").value = grant.board.name;
  get("rename-form").hidden = false;
  get("board-name").focus();
}
function leavePage() {
  const returnTarget={boardId:grant?.board.boardId,restoreProjectFocus:pageTrigger?.classList.contains("account-project-card")};
  snapshotBoard(); closeDetail({restoreFocus:false});
  clearBoard(true); dialog.hidden = true; dismissPicker({focus:false});
  if (homeSnapshot) {
    for (const [node, hidden, inert, display, priority] of homeSnapshot.nodes) if (node.isConnected) {node.hidden=hidden;node.inert=inert;if(display)node.style.setProperty("display",display,priority);else node.style.removeProperty("display");}
    document.body.style.overflow = homeSnapshot.overflow;
    window.scrollTo(0,homeSnapshot.scroll);
    (pageTrigger?.isConnected ? pageTrigger : document.querySelector("#prompt"))?.focus({preventScroll:true});
    homeSnapshot=null;
  }
  window.dispatchEvent(new CustomEvent("topview:board-workspace-left",{detail:returnTarget}));
}

const selected = new Map();
const seenNavigations = new Set();
let grant,
  boardPage = 1,
  taskPage = 1,
  epoch = 0,
  modelRequest = 0,
  assetRequest = 0,
  boardRequest = 0;
const boardPager = createScrollPager({
  getId: (board) => board.boardId,
  pageSize: 30,
});
const assetPager = createScrollPager({
  getId: (task) => task.boardTaskId || task.taskId,
  pageSize: 24,
});
let boardScrollObserver, taskScrollObserver;
let models = [],
  quote,
  busy = false,
  mode = "projects",
  currentTask,
  focusedOutput,
  unavailableOutput,
  lastIntentTarget = "",
  pollTimer,
  externalPollTimer,
  externalResumeTimer,
  externalProbeEpoch = null,
  externalPollErrors = 0,
  externalProbeWatermarkMs = null,
  inFlightFirstPage = null,
  permissionTimer;
const EXTERNAL_POLL_INTERVAL_MS = 3000;
const EXTERNAL_POLL_MAX_INTERVAL_MS = 60000;
const EXTERNAL_RESUME_COALESCE_MS = 200;
const EXTERNAL_PROBE_PAGE_NO = 1;
const EXTERNAL_PROBE_MAX_CATCHUP_PAGES = 3;
// Current detail request intent, including failed loads; never an authorization or cached output.
let detailTarget = null,
  detailRequest = 0,
  recovery,
  pendingOpen,
  receipt,
  receiptTimer,
  assetObserver,
  catalog,
  catalogRequest,
  catalogExpires = 0;
async function loadCatalog() {
  if (catalog && catalogExpires > Date.now()) return catalog;
  if (!catalogRequest) {
    catalogRequest = service()
      .boardCall("catalog", {})
      .then((data) => {
        if (
          !data ||
          !Object.keys(tools).every((type) => Array.isArray(data[type]?.models))
        )
          return null;
        catalog = data;
        catalogExpires = Date.now() + 60000;
        return data;
      })
      .finally(() => {
        catalogRequest = null;
      });
  }
  return catalogRequest;
}
function element(tag, text) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  return node;
}
function button(text, run) {
  const node = element("button", text);
  node.type = "button";
  node.onclick = () => perform(run);
  return node;
}
const notice = (text) => {
  get("notice").textContent = text;
};
const writable = () => ["owner", "editor"].includes(grant?.board.myRole);
const library = mountBoardLibrary({
  panel: get("library"),
  call,
  perform,
  listAssets: loadAssets,
  writable,
  showAssets(visible) {
    closeDetail({restoreFocus:false});
    stopStatusPoll();
    stopExternalPoll();
    externalProbeWatermarkMs = null;
    inFlightFirstPage = null;
    ++assetRequest;
    ++detailRequest;
    currentTask = null;
    focusedOutput = null; unavailableOutput = null;
    get("detail").hidden = true;
    get("tasks").replaceChildren();
    get("assets").hidden = !visible;
    get("create").hidden = true;
    taskPage = 1;
    assetPager.reset();
  },
  async usePreset(request) {
    if (!writable()) return;
    await restoreForm({ ...request, inputImages: [] });
    notice(
      "Review the preset and select any required Board references before requesting a quote.",
    );
  },
});
function invalidate() {
  quote = null;
  get("estimate").textContent = "";
  get("submit").hidden = true;
}
function clearBoard(forget = false) {
  closeDetail({restoreFocus:false});
  assetContext = null;
  library.leave();
  stopStatusPoll();
  stopExternalPoll();
  externalProbeEpoch = null;
  externalPollErrors = 0;
  externalProbeWatermarkMs = null;
  inFlightFirstPage = null;
  clearTimeout(receiptTimer);
  clearInterval(permissionTimer);
  assetObserver?.disconnect();
  boardScrollObserver?.disconnect();
  taskScrollObserver?.disconnect();
  boardPager.reset();
  assetPager.reset();
  ++epoch;
  ++detailRequest;
  ++modelRequest;
  if (forget) {
    recovery = null;
    pendingOpen = null;
    service()
      ?.boardCall("leave", {})
      .catch(() => {});
  } else if (grant)
    service()
      ?.boardCall("close", {}, grant.handle)
      .catch(() => {});
  receipt = null;
  get("receipt").replaceChildren();
  get("receipt").hidden = true;
  grant = null;
  selected.clear();
  currentTask = null;
  focusedOutput = null; unavailableOutput = null;
  models = [];
  invalidate();
  get("model").replaceChildren();
  get("parameters").replaceChildren();
  get("tasks").replaceChildren();
  get("detail").replaceChildren();
  get("detail").hidden = true;
  get("task-query").value = "";
  get("media").value = "";
  taskPage = 1;
}
async function perform(work) {
  try {
    await work();
  } catch (error) {
    if (error.message === "Board changed.") return;
    if (
      [
        "BOARD_ACCESS_UNAVAILABLE",
        "BOARD_GRANT_EXPIRED",
        "Board access changed.",
      ].includes(error.message)
    ) {
      const target = detailDialog.open ? detailTarget : null;
      if (grant)
        recovery = {
          boardId: grant.board.boardId,
          taskId: target?.taskId,
          boardOutputId: target?.boardOutputId,
          preferTarget: Boolean(target),
          form: !get("create").hidden,
          request: {
            taskType: get("tool").value,
            model: currentModel()?.submitModel,
            prompt: get("prompt").value,
            ...formValues(),
            inputImages: [...selected.keys()].map((boardOutputId) => ({
              boardOutputId,
            })),
          },
        };
      clearBoard();
      get("space").hidden = true;
      get("tabs").hidden = true;
      get("picker").hidden = false;
      get("boards").replaceChildren();
      get("title").textContent = "Boards";
      get("reconnect").hidden = !(pendingOpen || recovery);
      notice("Board access changed. Reconnect to restore your workspace.");
    } else {
      if (pendingOpen) get("reconnect").hidden = false;
      notice(
        error.message || "Unable to complete this action. Please try again.",
      );
    }
  }
}
async function call(action, data = {}) {
  const turn = epoch;
  if (!service()?.boardCall)
    throw new Error("Reconnect Topview to open Boards.");
  let result;
  try {
    result = await service().boardCall(
      action,
      { ...data, ...(grant ? { boardId: grant.board.boardId } : {}) },
      grant?.handle,
    );
  } catch (error) {
    if (turn !== epoch) throw new Error("Board changed.");
    throw error;
  }
  if (turn !== epoch) throw new Error("Board changed.");
  return result;
}
function showDialog() {
  if (!dialog.hidden) return;
  pageTrigger = document.activeElement;
  homeSnapshot = {scroll:window.scrollY, overflow:document.body.style.overflow,
    nodes:[...document.body.children].filter(node=>node!==dialog && !["SCRIPT","LINK","STYLE"].includes(node.tagName))
      .map(node=>[node,node.hidden,node.inert,node.style.getPropertyValue("display"),node.style.getPropertyPriority("display")])};
  for (const [node] of homeSnapshot.nodes) {node.hidden=true;node.inert=true;node.style.setProperty("display","none","important");}
  document.body.style.overflow="";
  dialog.hidden=false;window.scrollTo(0,0);get("switch").focus();
}
function showView(form) {
  closeDetail({restoreFocus:false});
  library.leave();
  get("assets").hidden = form;
  get("create").hidden = !form;
  if (form) {
    stopExternalPoll();
    get("prompt").focus();
  } else {
    scheduleExternalPoll();
  }
}
function setScrollStatus(id, text, {retry, busy} = {}) {
  const node = get(id);
  if (!node) return;
  if (!text && !retry) { node.hidden = true; node.replaceChildren(); return; }
  node.hidden = false;
  node.replaceChildren();
  if (text) node.append(element("p", text));
  if (retry) node.append(button(copy("errors.retry", "Retry"), retry));
  if (busy) node.setAttribute("aria-busy", "true");
  else node.removeAttribute("aria-busy");
}
function boardCard(board) {
  const card = button(board.name || "Untitled Board", () => openBoard(board.boardId));
  card.className = "board-picker-card";
  card.dataset.boardId = board.boardId;
  const meta = element("small", formatModified(board.gmtModify) || copy("board.board", "Board"));
  meta.className = "board-picker-meta";
  card.append(meta);
  return card;
}
function paintBoardList(rows, {append = false} = {}) {
  const root = get("boards");
  if (!append) root.replaceChildren();
  if (!rows.length && !append) {
    root.append(element("p", copy("board.noMatchingBoards", "No matching Boards.")));
    return;
  }
  root.append(...rows.map(boardCard));
}
function observeScroll(observer, sentinel, root, onVisible) {
  observer?.disconnect?.();
  if (typeof IntersectionObserver === "undefined" || !sentinel) return null;
  const next = new IntersectionObserver((entries) => {
    if (entries.some((entry) => entry.isIntersecting)) onVisible();
  }, { root, rootMargin: "80px" });
  next.observe(sentinel);
  return next;
}
async function findBoards({append = false} = {}) {
  const name = get("query").value.trim();
  try {
    setScrollStatus("board-status", copy(append ? "board.loadingMore" : "board.loadingBoards", append ? "Loading more…" : "Loading Boards…"), {busy: true});
    if (!append) notice(copy("board.loadingBoards", "Loading Boards…"));
    const result = await boardPager.load(({pageNo}) => call("list", { name, pageNo }), { append });
    if (result.stale) return;
    if (result.ignored) { setScrollStatus("board-status"); return; }
    paintBoardList(result.unique, {append});
    setScrollStatus("board-status");
    notice("");
    boardScrollObserver = observeScroll(
      boardScrollObserver,
      get("board-sentinel"),
      get("board-scroll"),
      () => { if (boardPager.hasMore && boardPager.status === "idle") perform(() => findBoards({append: true})); },
    );
  } catch (error) {
    if (error?.message === "Board changed.") return;
    setScrollStatus("board-status", copy("board.boardsFailed", "Could not load Boards. Retry."), {retry: () => findBoards({append})});
    if (!append) notice(copy("board.boardsFailed", "Could not load Boards. Retry."));
    throw error;
  }
}
async function picker(entry = mode, switching = false) {
  if (!switching) {snapshotBoard(); clearBoard();}
  mode = entry;
  boardPage = 1;
  boardPager.reset();
  showDialog();
  if (!switching || !grant) get("title").textContent = "Boards";
  get("receipt").hidden = true;
  get("picker").hidden = false;
  get("switch").setAttribute("aria-expanded", "true");
  dialog.classList.toggle("board-switching", Boolean(switching && grant));
  get("space").hidden = !(switching && grant);
  get("tabs").hidden = !grant;
  get("new").hidden = Boolean(switching && grant);
  get("boards").replaceChildren();
  notice("Loading Boards…");
  await findBoards();
  get("query").focus();
}
async function openBoard(boardId, taskId, boardOutputId, preferTarget = false) {
  snapshotBoard();
  if (recovery && (recovery.boardId!==boardId || recovery.taskId!==taskId || recovery.boardOutputId!==boardOutputId)) recovery=null;
  clearBoard();
  const cached = !taskId && !recovery ? uiStates.get(boardId) : null;
  const turn = epoch;
  const opening = {
    boardId,
    taskId,
    boardOutputId,
    preferTarget,
    loading: true,
  };
  pendingOpen = opening;
  showDialog();
  notice("Opening Board…");
  get("reconnect").hidden = true;
  let data;
  try {
    data = await call("open", { boardId, taskId });
  } finally {
    opening.loading = false;
  }
  get("reconnect").hidden = true;
  pendingOpen = null;
  grant = data;
  permissionTimer = setInterval(() => {
    if (!document.hidden) perform(checkAccess);
  }, 45000);
  get("title").textContent = data.board.name || "Board";
  get("title").title=get("title").textContent;
  get("switch").setAttribute("aria-label",copy("board.switch","Switch Board")+" · "+get("title").textContent);
  dismissPicker({focus:false});
  get("tabs").hidden = false;
  get("space").hidden = false;
  get("documents-tab").hidden =
    get("create-tab").hidden =
      !writable();
  get("rename-form").hidden = true;
  const requestedType = Object.hasOwn(tools, mode) ? mode : "text_to_image";
  if (
    ![...get("tool").options].some((option) => option.value === requestedType)
  )
    get("tool").add(new Option(tools[requestedType], requestedType));
  get("tool").value = requestedType;
  const form = !taskId && writable() && (cached ? cached.form : mode !== "projects");
  get("task-query").value = cached?.query || "";
  get("media").value = cached?.media || "";
  taskPage = cached?.page || 1;
  showView(form);
  get("tasks").tabIndex = -1;
  redrawSelection();
  notice(writable() ? "" : "Read-only Board");
  await Promise.all([
    cached?.library?.mode ? library.restore(cached.library) : loadAssets(),
    form ? loadModels() : undefined,
    taskId ? detail(taskId, boardOutputId, {context:null, open:preferTarget || !cached}) : undefined,
  ]);
  if (turn !== epoch) return;
  if (data.resume?.pending && writable()) {
    if (!preferTarget) {
      if (data.resume.request) await restoreForm(data.resume.request);
      if (turn !== epoch) return;
      quote = { quoteId: data.resume.quoteId, canSubmit: true };
      showView(true);
    }
    renderPending(data.resume);
  } else if (data.resume?.creationId) await refreshReceipt();
  if (turn !== epoch) return;
  if (
    !preferTarget &&
    recovery?.boardId === boardId &&
    writable() &&
    !data.resume?.pending
  ) {
    const saved = recovery;
    recovery = null;
    if (saved.form) await restoreForm(saved.request);
  }
  if (turn === epoch) {
    recovery = null;
    if (cached && !data.resume?.pending) {
      if (cached.draft && writable() && Object.hasOwn(tools,cached.draft.taskType)) {
        await restoreForm(cached.draft);
        if (turn !== epoch) return;
        if (!cached.form) {
          get("create").hidden=true; get("assets").hidden=false;
          if (cached.library?.mode) await library.restore(cached.library);
        }
      }
      requestAnimationFrame(()=>{if(turn===epoch&&!dialog.hidden)window.scrollTo(0,cached.scroll||0);});
    }
  }
}
async function checkAccess() {
  if (!grant) return;
  const { myRole } = await call("access");
  const wasWritable = writable();
  grant.board.myRole = myRole;
  get("documents-tab").hidden = !writable();
  if (!writable()) {
    invalidate();
    if (wasWritable || !get("create").hidden) showView(false);
    get("create-tab").hidden =
      get("rename-form").hidden =
        true;
    if (currentTask)
      await detail(
        currentTask.boardTaskId || currentTask.taskId,
        focusedOutput || unavailableOutput,
        {open:false,keepSequence:true},
      );
  } else get("create-tab").hidden = false;
}
window.addEventListener("focus", () => {
  perform(checkAccess);
  scheduleExternalResumeProbe();
});
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "hidden") {
    stopExternalPoll();
    return;
  }
  scheduleExternalResumeProbe();
});
function assetActions(task) {
  const refs = outputs(task);
  const ref = refs[0];
  const items = [];
  const downloadAction = ref?.url
    ? {
        label: copy("board.download", "Download"),
        run: () => perform(() => download(task.boardTaskId || task.taskId, ref.boardOutputId)),
      }
    : null;
  if (ref?.url) {
    items.push({
      icon: "continue",
      label: copy("board.continueCodex", "Continue in Agent"),
      run: () => perform(() => draft([ref])),
    });
    if (ref.kind === "image" && writable()) {
      items.push({
        icon: "reference",
        label: copy("board.useReference", "Use as reference"),
        run: () =>
          perform(async () => {
            if (["image_edit", "image_to_video"].includes(get("tool").value) && currentModel() && !selected.has(ref.boardOutputId) && selected.size >= referenceLimit(currentModel()))
              throw new Error("Replace an existing reference before adding " + ref.boardOutputId + ".");
            const saved = {model: currentModel()?.submitModel, ...formValues()};
            selected.set(ref.boardOutputId, ref); invalidate();
            if (get("tool").value === "text_to_image") get("tool").value = "image_edit";
            if (get("tool").value === "text_to_video") get("tool").value = "image_to_video";
            closeDetail({restoreFocus:false}); showView(true); await loadModels(saved);
          }),
      });
    }
  }
  const fromReceipt = receipt?.outputs?.some((output) => output.boardTaskId === (task.boardTaskId || task.taskId)) ? receipt.request : null;
  const savedRequest = originalForm(task, fromReceipt);
  if (writable() && (savedRequest || task.creationId)) {
    items.push({
      icon: "reuse",
      label: copy("board.reuse", "Reuse parameters"),
      run: () =>
        perform(async () => {
          const original = task.creationId ? await call("receiptByTask", {taskId: task.boardTaskId || task.taskId}) : null;
          closeDetail({restoreFocus:false}); await restoreForm(original?.request || savedRequest);
        }),
    });
  }
  return createBoardCardActions({
    id: task.boardTaskId || task.taskId,
    download: downloadAction,
    items,
    moreLabel: copy("board.moreAssetActions", "More actions"),
  });
}
function paintAssetCard(task) {
  const open = button(
    task.customName || task.name || task.parameters?.prompt?.slice(0, 65) || task.toolType || "Asset",
    () => detail(task.boardTaskId || task.taskId, undefined, {context: assetContext}),
  );
  open.className = "board-asset-open";
  const output = outputs(task)[0];
  const preview = output?.thumbnail;
  if (preview) {
    const image = element("img");
    image.src = preview; image.loading = "lazy"; image.alt = "";
    open.prepend(image);
  }
  if (!preview && output?.kind === "video") {
    const video = element("video");
    video.className = "board-thumb"; video.preload = "metadata"; video.playsInline = true; video.muted = true;
    const url = new URL(output.url); url.hash = "t=0.1";
    if (assetObserver) { video.dataset.previewUrl = url.href; assetObserver.observe(video); }
    else video.src = url.href;
    open.prepend(video);
  }
  if (!preview && output?.kind !== "video") {
    const placeholder = element("div", output?.kind === "audio" ? "♫" : "▧");
    placeholder.className = "board-media-placeholder"; placeholder.setAttribute("aria-hidden", "true");
    open.prepend(placeholder);
  }
  const meta = element("small", [grant.board.name, task.status, task.mediaType].filter(Boolean).join(" · "));
  meta.className = "board-asset-meta";
  open.append(meta);
  const card = element("div");
  card.className = "board-asset-card";
  card.dataset.boardTaskId = task.boardTaskId || task.taskId;
  card.tabIndex = 0;
  card.setAttribute("role", "button");
  const openDetail = () => detail(task.boardTaskId || task.taskId, undefined, {context: assetContext});
  open.onclick = (event) => { event.stopPropagation(); perform(openDetail); };
  card.addEventListener("click", (event) => {
    if (event.target.closest(".board-card-actions")) return;
    perform(openDetail);
  });
  card.addEventListener("keydown", (event) => {
    if (event.target.closest(".board-card-actions")) return;
    if (event.key === "Enter" || event.key === " ") { event.preventDefault(); perform(openDetail); }
  });
  card.append(open);
  const actions = assetActions(task);
  if (actions) card.append(actions);
  return library.assetCard(task, card);
}
function updateAssetContext(page, search, mediaType, folderKey) {
  const snap = assetPager.snapshot();
  assetContext = buildAssetNavContext({
    items: assetPager.items,
    page,
    pageSize: page?.pageSize || 24,
    hasMore: assetPager.hasMore,
    cursor: snap.cursor,
    loadedPageNo: assetPager.loadedPageNo || 1,
    startPageNo: snap.startPageNo,
    prevCursor: snap.prevCursor,
    hasPrev: snap.hasPrev,
    hasNext: snap.hasNext,
    query: search,
    mediaType,
    folderKey,
  });
  library.page(assetContext.page);
}
function assetTaskId(task) {
  return task?.boardTaskId || task?.taskId;
}
function filtersChanged(search, mediaType, folderKey, generation) {
  const folder = library.folderInput();
  const currentKey = folder ? { groupId: folder.groupId, includeDescendants: folder.includeDescendants } : null;
  return (
    assetPager.snapshot().generation !== generation ||
    get("task-query").value.trim() !== search ||
    get("media").value !== mediaType ||
    JSON.stringify(currentKey) !== JSON.stringify(folderKey)
  );
}
function applyLoadedTaskStatusUpdates(updates) {
  if (!updates || updates.size === 0 || !assetPager.items.length) return;
  const previous = new Map();
  for (const item of assetPager.items) {
    const id = assetTaskId(item);
    if (id != null && id !== "") {
      previous.set(String(id), {
        status: item.status,
        outputCount: outputs(item).length,
      });
    }
  }
  const merged = mergeLoadedTaskStatuses(assetPager.items, updates, assetTaskId);
  let index = 0;
  assetPager.patchItems(() => merged[index++]);
  for (const task of assetPager.items) {
    const id = assetTaskId(task);
    if (id == null || id === "") continue;
    const card = get("tasks").querySelector(`[data-board-task-id="${CSS.escape(String(id))}"]`);
    if (!card) continue;
    const prev = previous.get(String(id));
    const nextOutputCount = outputs(task).length;
    const needsCardRepaint = Boolean(
      prev && (
        (prev.outputCount === 0 && nextOutputCount > 0) ||
        (prev.status !== task.status && !hasRunningTasks([task]))
      ),
    );
    if (needsCardRepaint) {
      card.replaceWith(paintAssetCard(task));
    } else {
      const meta = card.querySelector(".board-asset-meta");
      if (meta) meta.textContent = [grant.board.name, task.status, task.mediaType].filter(Boolean).join(" · ");
    }
  }
}
async function refreshAssetStatuses() {
  if (!grant || get("assets").hidden) return;
  const folder = library.folderInput();
  const search = get("task-query").value.trim();
  const mediaType = get("media").value;
  const folderKey = folder ? { groupId: folder.groupId, includeDescendants: folder.includeDescendants } : null;
  const generation = assetPager.snapshot().generation;
  const loaded = assetPager.loadedPageNo;
  if (!loaded || !hasRunningTasks(assetPager.items)) return;
  const pagesToPoll = statusPollPageCount(
    loaded,
    assetPager.items.length,
    assetContext?.page?.pageSize || 24,
  );
  const updates = new Map();
  try {
    if (folderKey) {
      let cursor;
      let fetched = 0;
      const target = assetPager.items.length;
      while (fetched < target) {
        if (filtersChanged(search, mediaType, folderKey, generation)) return;
        const page = await call("folderTasks", {
          ...folderKey, pageSize: 24,
          ...(cursor ? { cursor } : {}),
          ...(search ? { search } : {}),
          ...(mediaType ? { mediaType } : {}),
        });
        const rows = pageItems(page);
        for (const task of rows) {
          const id = assetTaskId(task);
          if (id != null && id !== "") updates.set(String(id), task);
        }
        fetched += rows.length;
        cursor = page?.nextCursor;
        if (!cursor || !rows.length) break;
      }
    } else {
      for (let n = 1; n <= pagesToPoll; n += 1) {
        if (filtersChanged(search, mediaType, folderKey, generation)) return;
        const page = n === EXTERNAL_PROBE_PAGE_NO && !search
          ? await fetchFirstAssetPage(epoch, mediaType, generation)
          : await call("tasks", { pageNo: n, name: search, mediaType });
        for (const task of pageItems(page)) {
          const id = assetTaskId(task);
          if (id != null && id !== "") updates.set(String(id), task);
        }
      }
    }
  } catch {
    // Keep the loaded window; retry later if tasks are still running.
  }
  if (filtersChanged(search, mediaType, folderKey, generation)) return;
  applyLoadedTaskStatusUpdates(updates);
  stopStatusPoll();
  if (hasRunningTasks(assetPager.items)) ensureStatusPoll();
}
function stopStatusPoll() {
  clearTimeout(pollTimer);
  pollTimer = undefined;
}
function ensureStatusPoll() {
  if (pollTimer) return;
  pollTimer = setTimeout(() => {
    pollTimer = undefined;
    perform(refreshAssetStatuses);
  }, 7000);
}
function fetchFirstAssetPage(probeEpoch, mediaType, generation) {
  const key = `${probeEpoch}:${mediaType}:${generation}`;
  if (inFlightFirstPage && inFlightFirstPage.key === key) {
    return inFlightFirstPage.promise;
  }
  const promise = call("tasks", { pageNo: EXTERNAL_PROBE_PAGE_NO, name: "", mediaType });
  const entry = { key, promise };
  inFlightFirstPage = entry;
  const clear = () => {
    if (inFlightFirstPage === entry) inFlightFirstPage = null;
  };
  promise.then(clear, clear);
  return promise;
}
function externalPollDelayMs() {
  if (externalPollErrors <= 0) return EXTERNAL_POLL_INTERVAL_MS;
  return Math.min(
    EXTERNAL_POLL_INTERVAL_MS * (2 ** Math.min(externalPollErrors, 5)),
    EXTERNAL_POLL_MAX_INTERVAL_MS,
  );
}
function stopExternalPoll() {
  clearTimeout(externalPollTimer);
  externalPollTimer = undefined;
  clearTimeout(externalResumeTimer);
  externalResumeTimer = undefined;
}
function canProbeExternalAssets() {
  if (!grant || dialog.hidden || get("assets").hidden) return false;
  if (typeof document !== "undefined" && document.visibilityState === "hidden") return false;
  if (library.folderInput() || get("task-query").value.trim()) return false;
  return true;
}
function scheduleExternalPoll() {
  clearTimeout(externalPollTimer);
  externalPollTimer = undefined;
  if (!canProbeExternalAssets()) return;
  externalPollTimer = setTimeout(() => perform(probeExternalAssets), externalPollDelayMs());
}
function scheduleExternalResumeProbe() {
  if (!canProbeExternalAssets()) {
    stopExternalPoll();
    return;
  }
  if (externalResumeTimer) return;
  externalResumeTimer = setTimeout(() => {
    externalResumeTimer = undefined;
    if (!canProbeExternalAssets()) return;
    perform(probeExternalAssets);
  }, EXTERNAL_RESUME_COALESCE_MS);
}
async function probeExternalAssets() {
  clearTimeout(externalPollTimer);
  externalPollTimer = undefined;
  if (!canProbeExternalAssets() || externalProbeEpoch === epoch) return;
  if (assetPager.status === "loading") {
    scheduleExternalPoll();
    return;
  }
  const probeEpoch = epoch;
  const mediaType = get("media").value;
  const generation = assetPager.snapshot().generation;
  externalProbeEpoch = probeEpoch;
  try {
    const page = await fetchFirstAssetPage(probeEpoch, mediaType, generation);
    if (probeEpoch !== epoch || !canProbeExternalAssets() || filtersChanged("", mediaType, null, generation)) {
      return;
    }
    externalPollErrors = 0;
    const firstRows = pageItems(page);
    if (hasRunningTasks(assetPager.items)) {
      const updates = new Map();
      for (const task of firstRows) {
        const id = assetTaskId(task);
        if (id != null && id !== "") updates.set(String(id), task);
      }
      applyLoadedTaskStatusUpdates(updates);
      if (!hasRunningTasks(assetPager.items)) stopStatusPoll();
    }
    const existingIds = new Set(assetPager.items.map(assetTaskId).filter((id) => id != null && id !== ""));
    const firstPick = selectNewExternalRows(firstRows, existingIds, externalProbeWatermarkMs, assetTaskId);
    const incoming = [...firstPick.fresh];
    const pageSize = page?.pageSize || 24;
    if (!firstPick.reachedBoundary && firstRows.length >= pageSize) {
      for (let extraPageNo = EXTERNAL_PROBE_PAGE_NO + 1; extraPageNo <= EXTERNAL_PROBE_MAX_CATCHUP_PAGES; extraPageNo += 1) {
        const extraPage = await call("tasks", { pageNo: extraPageNo, name: "", mediaType });
        if (probeEpoch !== epoch || !canProbeExternalAssets() || filtersChanged("", mediaType, null, generation)) {
          return;
        }
        const extraRows = pageItems(extraPage);
        const extraPick = selectNewExternalRows(extraRows, existingIds, externalProbeWatermarkMs, assetTaskId);
        incoming.push(...extraPick.fresh);
        if (extraPick.reachedBoundary || extraRows.length < pageSize) break;
      }
    }
    const hadItems = assetPager.items.length > 0;
    const prepended = assetPager.prependItems(incoming);
    if (prepended.unique.length > 0) {
      externalProbeWatermarkMs = maxTaskCreatedAtMs(prepended.unique, externalProbeWatermarkMs);
      const cards = prepended.unique.map(paintAssetCard);
      if (!hadItems) get("tasks").replaceChildren(...cards);
      else get("tasks").prepend(...cards);
      if (Number.isFinite(page?.total)) get("total").textContent = String(page.total);
      updateAssetContext(page, "", mediaType, null);
      if (hasRunningTasks(assetPager.items)) ensureStatusPoll();
    }
  } catch {
    if (probeEpoch === epoch) externalPollErrors += 1;
    // Keep the loaded window; retry on the next interval.
  } finally {
    if (externalProbeEpoch === probeEpoch) externalProbeEpoch = null;
    if (probeEpoch === epoch) scheduleExternalPoll();
  }
}
async function loadAssets({append = false} = {}) {
  const folder = library.folderInput();
  const search = get("task-query").value.trim();
  const mediaType = get("media").value;
  const folderKey = folder ? { groupId: folder.groupId, includeDescendants: folder.includeDescendants } : null;
  if (!append) {
    stopExternalPoll();
    library.resetPage();
    taskPage = 1;
    assetObserver?.disconnect();
    assetObserver =
      typeof IntersectionObserver === "undefined"
        ? null
        : new IntersectionObserver((entries) => {
            for (const entry of entries)
              if (entry.isIntersecting) {
                const clip = entry.target;
                clip.src = clip.dataset.previewUrl;
                assetObserver.unobserve(clip);
              }
          }, { root: get("task-scroll") || null });
    setScrollStatus("task-status", copy("board.loading", "Loading asset…"), {busy: true});
  } else setScrollStatus("task-status", copy("board.loadingMore", "Loading more…"), {busy: true});
  try {
    const result = await assetPager.load(async ({pageNo, cursor}) => {
      if (folderKey) {
        return call("folderTasks", {
          ...folderKey, pageSize: 24,
          ...(cursor ? { cursor } : {}),
          ...(search ? { search } : {}),
          ...(mediaType ? { mediaType } : {}),
        });
      }
      return call("tasks", { pageNo, name: search, mediaType });
    }, { append });
    if (result.stale) return;
    if (result.ignored) { setScrollStatus("task-status"); return; }
    if (!append) get("tasks").replaceChildren();
    closeBoardCardActionMenu();
    if (!assetPager.items.length) get("tasks").replaceChildren(element("p", copy("board.noMatchingAssets", "No matching assets or tasks.")));
    else get("tasks").append(...result.unique.map(paintAssetCard));
    get("total").textContent = Number.isFinite(result.page?.total) ? String(result.page.total) : "";
    updateAssetContext(result.page, search, mediaType, folderKey);
    setScrollStatus("task-status");
    taskScrollObserver = observeScroll(
      taskScrollObserver,
      get("task-sentinel"),
      get("task-scroll"),
      () => { if (assetPager.hasMore && assetPager.status === "idle") perform(() => loadAssets({append: true})); },
    );
    stopStatusPoll();
    if (!append && !folderKey && !search) {
      externalProbeWatermarkMs = maxTaskCreatedAtMs(
        assetPager.items,
        assetPager.items.length === 0 ? Math.floor(Date.now() / 1000) * 1000 : null,
      );
    }
    const running = ["init", "running", "pending", "processing"];
    if (assetPager.items.some((task) => running.includes(task.status)))
      ensureStatusPoll();
    scheduleExternalPoll();
  } catch (error) {
    if (error?.message === "Board changed.") return;
    setScrollStatus("task-status", copy("board.loadFailed", "Could not load this asset. Retry."), {retry: () => loadAssets({append})});
    if (!append) throw error;
  }
}

function redrawSelection() {
  const frame =
    currentModel()?.inputImageMode === "startEndFrame" &&
    get("tool").value === "image_to_video";
  get("selected").previousElementSibling.textContent = frame
    ? "First and last frames"
    : "References";
  const rows = [...selected.values()].map((ref, i) => {
    const row = element("div");
    row.className = "board-row";
    row.append(
      element(
        "span",
        (frame
          ? i === 0
            ? "First frame"
            : "Last frame"
          : "Reference " + (i + 1)) +
          " · " +
          ref.boardOutputId,
      ),
      button("Remove", () => {
        selected.delete(ref.boardOutputId);
        invalidate();
        redrawSelection();
      }),
    );
    if (frame && selected.size === 2 && i === 1)
      row.append(
        button("Swap frames", () => {
          const refs = [...selected.values()].reverse();
          selected.clear();
          for (const ref of refs) selected.set(ref.boardOutputId, ref);
          invalidate();
          redrawSelection();
        }),
      );
    return row;
  });
  get("selected").replaceChildren(...rows);
  if (
    !frame &&
    ["image_edit", "image_to_video"].includes(get("tool").value) &&
    currentModel()
  ) {
    get("selected").append(
      element(
        "small",
        "Up to " + referenceLimit(currentModel()) + " reference images.",
      ),
    );
  }
  if (frame && rows.length < 2)
    get("selected").append(
      element(
        "small",
        rows.length
          ? "Last frame (optional): select another Board image."
          : "First frame: select or upload a Board image.",
      ),
    );
}
function formatModified(value) {
  if(!value)return "";
  const date=new Date(value);
  return Number.isFinite(date.getTime()) ? new Intl.DateTimeFormat(language,{dateStyle:"medium",timeStyle:"short"}).format(date) : String(value);
}
function paintDetail(task, requestedOutput, {focus = false, control} = {}) {
  pauseDetail();
  const area = get("detail"), stage = get("detail-media"), refs = outputs(task);
  const requested = refs.find(ref=>ref.boardOutputId===requestedOutput);
  const missingOutput = Boolean(requestedOutput && !requested);
  const ref = missingOutput ? null : requested || refs[0];
  focusedOutput = ref?.boardOutputId || null;
  unavailableOutput = missingOutput ? requestedOutput : null;
  const heading=element("h3",task.customName||task.name||task.toolType||copy("board.details","Asset details"));
  heading.id="bw-detail-title";
  const source=element("p",[task.status,task.parameters?.modelName,task.parameters?.aspectRatio,
    task.parameters?.resolution,formatModified(task.gmtModify)].filter(Boolean).join(" · "));
  source.className="board-detail-meta";
  area.hidden=false;area.replaceChildren(heading,source);stage.replaceChildren();
  if(task.parameters?.prompt){
    const box=element("div");box.className="board-detail-prompt-box";
    const prompt=element("p",task.parameters.prompt);prompt.className="board-detail-prompt";
    box.append(element("h4",copy("board.prompt","Prompt")),prompt);
    area.append(box);
  }
  const failure=task.failReason||task.errorMessage;
  if(failure){const error=element("p",failure);error.setAttribute("role","alert");area.append(error);}
  if(missingOutput){
    const warning=element("p",copy("board.outputUnavailable","The requested output is unavailable. Showing the authorized task."));
    warning.setAttribute("role","status");area.append(warning);notice(warning.textContent);
  }
  if(refs.length>1 || (missingOutput && refs.length)){
    const label=element("label",copy("board.output","Output")), select=element("select");
    select.id="bw-output";
    if(missingOutput){const placeholder=new Option(copy("board.output","Output"),"",true,true);placeholder.disabled=true;select.add(placeholder);}
    refs.forEach((output,index)=>select.add(new Option(copy("board.outputNumber","Output {{number}}",{number:index+1})+" · "+output.kind,output.boardOutputId)));
    select.value=ref?.boardOutputId || "";
    select.onchange=()=>perform(()=>detail(task.boardTaskId||task.taskId,select.value,{open:false,keepSequence:true,navigation:true,control:"output"}));
    label.append(select);area.append(label);
  }
  const actions=element("div");actions.className="board-detail-actions";
  if(ref){
    const media=element(ref.kind==="image"?"img":ref.kind==="audio"?"audio":"video");
    media.src=ref.url;media.className="board-preview";
    if(ref.kind!=="image"){media.controls=true;media.preload="metadata";media.playsInline=true;}
    else media.alt=task.customName||task.name||"Board image";
    media.onerror=()=>{
      if(!detailDialog.open || currentTask!==task)return;
      const error=element("p",copy("studios.noPreview","No preview available"));error.className="board-preview-error";error.setAttribute("role","status");
      if(!stage.querySelector(".board-preview-error"))stage.append(error);
    };
    if(requested){
      media.tabIndex=-1;media.classList.add("board-focused-output");
      media.setAttribute("aria-label","Selected Board output "+ref.boardOutputId);
    }
    stage.append(media);
    if(ref.kind==="image")actions.append(button(copy("board.enlarge","Enlarge"),()=>{
      const enlarged=detailDialog.classList.toggle("board-detail-enlarged");
      actions.querySelector("button")?.setAttribute("aria-pressed",String(enlarged));
      get("detail-fit").hidden=!enlarged;
      if(enlarged)get("detail-fit").focus({preventScroll:true});
    }));
    const continuation=button(copy("board.continueCodex","Continue in Agent"),()=>draft([ref]));
    continuation.className="board-continue-action";
    actions.append(button(copy("board.download","Download"),()=>download(task.boardTaskId||task.taskId,ref.boardOutputId)),continuation);
    if(ref.kind==="image" && writable())actions.append(button(copy("board.useReference","Use as reference"),async()=>{
      if(["image_edit","image_to_video"].includes(get("tool").value) && currentModel() && !selected.has(ref.boardOutputId) && selected.size>=referenceLimit(currentModel()))
        throw new Error("Replace an existing reference before adding "+ref.boardOutputId+".");
      const saved={model:currentModel()?.submitModel,...formValues()};
      selected.set(ref.boardOutputId,ref);invalidate();
      if(get("tool").value==="text_to_image")get("tool").value="image_edit";
      if(get("tool").value==="text_to_video")get("tool").value="image_to_video";
      closeDetail({restoreFocus:false});showView(true);await loadModels(saved);
    }));
    if(focus && requested && detailDialog.open && currentTask===task)media.focus({preventScroll:true});
  }else stage.append(element("p",copy("studios.noPreview","No preview available")));
  const fromReceipt=receipt?.outputs?.some(output=>output.boardTaskId===(task.boardTaskId||task.taskId))?receipt.request:null;
  const savedRequest=originalForm(task,fromReceipt);
  if(writable() && (savedRequest || task.creationId))actions.append(button(copy("board.reuse","Reuse parameters"),async()=>{
    const original=task.creationId?await call("receiptByTask",{taskId:task.boardTaskId||task.taskId}):null;
    closeDetail({restoreFocus:false});await restoreForm(original?.request||savedRequest);
  }));
  area.append(actions);
  get("position").textContent=copy("workbench.assetPreview","Asset preview");
  if(control==="output")get("output")?.focus({preventScroll:true});
}
function clearDetailError() {get("detail-error")?.remove();}
function detailControlError(error) {
  const code=[error?.message,error?.code].find(value=>["Board changed.","BOARD_ACCESS_UNAVAILABLE","BOARD_GRANT_EXPIRED","Board access changed."].includes(value));
  if(code)return new Error(code);
  if(error?.status===401 || error?.status===403)return new Error("BOARD_ACCESS_UNAVAILABLE");
  return null;
}
function showDetailError(error, retry, phase = "task") {
  clearDetailError();
  const region=element("div"), message=element("p",copy("board.loadFailed","Could not load this asset. Retry.")+(error?.status===404?" (404)":""));
  region.id="bw-detail-error";region.setAttribute("role","alert");
  region.dataset.failure=phase==="task" && error?.status===404?"task-unavailable":"load-failed";
  region.append(message,button(copy("errors.retry","Retry"),retry));get("detail").append(region);
  get("position").textContent=copy("workbench.assetPreview","Asset preview");
}
async function detail(id, boardOutputId, options = {}) {
  if(options.open===false && (!detailDialog.open || (currentTask?.boardTaskId||currentTask?.taskId)!==id))return false;
  const request=++detailRequest, wasOpen=detailDialog.open;
  if(options.open!==false){
    if(!options.keepSequence)taskNavigator.reset(options.context||null,id);
    if(!wasOpen){detailTrigger=document.activeElement;detailScroll=window.scrollY;detailOverflow=document.body.style.overflow;detailDialog.showModal();document.body.style.overflow="hidden";}
  }
  if(!detailDialog.open)return false;
  detailTarget = {taskId:id, boardOutputId};
  pauseDetail();clearDetailError();
  get("detail").setAttribute("aria-busy","true");
  get("position").textContent=copy("board.loading","Loading asset…");
  if(!options.navigation){
    const heading=element("h3",copy("board.details","Asset details"));heading.id="bw-detail-title";
    get("detail").hidden=false;get("detail").replaceChildren(heading);
    get("detail-media").replaceChildren(element("p",copy("board.loading","Loading asset…")));
  }
  updateDetailNavigation();
  if(!wasOpen && !boardOutputId)get("detail-close").focus();
  try{
    const task=await call("task",{taskId:id,boardOutputId,focus:true});
    if(request!==detailRequest || !detailDialog.open)return false;
    if(!task || (task.boardTaskId||task.taskId)!==id || (task.boardId && task.boardId!==grant?.board.boardId))throw new Error("Invalid Board task response.");
    currentTask=task;paintDetail(task,boardOutputId,{focus:options.open!==false,control:options.control});
    get("detail").removeAttribute("aria-busy");updateDetailNavigation();
    return true;
  }catch(error){
    if(request!==detailRequest || !detailDialog.open)return false;
    get("detail").removeAttribute("aria-busy");
    if(options.control==="output" && get("output"))get("output").value=focusedOutput || "";
    const control=detailControlError(error);if(control)throw control;
    showDetailError(error,options.retry || (()=>detail(id,boardOutputId,{...options,keepSequence:true})));
    return false;
  }
}
async function navigateDetail(delta) {
  if(navigating || !detailDialog.open || !taskNavigator.available(delta))return;
  const request=detailRequest;
  navigating=true;clearDetailError();updateDetailNavigation();
  try{
    let id;
    try{id=await taskNavigator.move(delta);}
    catch(error){
      if(request!==detailRequest || !detailDialog.open)return;
      const control=detailControlError(error);if(control)throw control;
      showDetailError(error,()=>navigateDetail(delta),"navigation");return;
    }
    if(request!==detailRequest || !detailDialog.open)return;
    if(id && await detail(id,undefined,{keepSequence:true,navigation:true,retry:()=>navigateDetail(delta)}))taskNavigator.commit(id);
  }finally{navigating=false;updateDetailNavigation();}
}

async function download(taskId, boardOutputId) {
  await call("download", { taskId, boardOutputId });
  notice("Download opened.");
}
function currentModel() {
  return models.find((m) => m.submitModel === get("model").value);
}
function parameters(saved = {}) {
  invalidate();
  const model = currentModel();
  const root = get("parameters");
  root.replaceChildren();
  if (!model) return;
  for (const [key, values] of Object.entries({
    ...model.submitParameterOptions,
    count: [1, 2, 3, 4],
  })) {
    if (
      !["aspectRatio", "resolution", "duration", "quality", "count"].includes(
        key,
      ) ||
      !Array.isArray(values) ||
      !values.length
    )
      continue;
    const label = element(
      "label",
      {
        aspectRatio: "Aspect ratio",
        resolution: "Resolution",
        duration: "Duration (s)",
        quality: "Quality",
        count: "Outputs",
      }[key],
    );
    const select = element("select");
    select.name = key;
    for (const value of values)
      select.add(new Option(String(value), String(value)));
    let initial =
      saved[key] ?? model.defaultSubmitParameters?.[key] ?? values[0];
    if (
      key === "resolution" &&
      typeof initial === "string" &&
      /^\d+p$/.test(initial)
    )
      initial = initial.slice(0, -1);
    if (values.some((v) => String(v) === String(initial)))
      select.value = String(initial);
    label.append(select);
    root.append(label);
  }
  redrawSelection();
}
async function loadModels(saved) {
  const request = ++modelRequest;
  models = [];
  get("model").replaceChildren();
  parameters();
  get("quote").disabled = true;
  let available;
  try {
    available = await loadCatalog();
  } catch {
    available = null;
  }
  if (request !== modelRequest) return;
  let tool = get("tool").value;
  if (available) {
    const enabled = Object.keys(tools).filter(
      (type) => available[type].models.length,
    );
    const matchingGroup = (type) =>
      tool.endsWith("video") ? type.endsWith("video") : !type.endsWith("video");
    if (!enabled.includes(tool))
      tool = enabled.find(matchingGroup) || enabled[0] || "";
    get("tool").replaceChildren();
    for (const [category, label] of [
      ["image", "Image"],
      ["video", "Video"],
    ]) {
      const group = element("optgroup");
      group.label = label;
      for (const type of enabled.filter((value) =>
        category === "video"
          ? value.endsWith("video")
          : !value.endsWith("video"),
      ))
        group.append(new Option(tools[type], type));
      if (group.children.length) get("tool").append(group);
    }
    get("tool").value = tool;
  }
  const config = available
    ? available[tool] || {}
    : await call("config", { taskType: tool });
  if (request !== modelRequest) return;
  models = (config.models || []).filter(
    (m) => m.submitModel && String(m.status) !== "0",
  );
  for (const model of models)
    get("model").add(
      new Option(model.displayName || model.submitModel, model.submitModel),
    );
  const initial =
    models.find(
      (m) =>
        m.submitModel === saved?.model || m.backendModelCode === saved?.model,
    ) ||
    models.find((m) => m.preferred) ||
    models[0];
  if (initial) get("model").value = initial.submitModel;
  parameters(saved);
  get("quote").disabled = !initial;
  if (!initial) notice("No models available for this tool.");
}
const formValues = () =>
  Object.fromEntries(
    [...get("parameters").querySelectorAll("select")].map((field) => [
      field.name,
      field.value,
    ]),
  );
async function draft(refs = [...selected.values()]) {
  await checkAccess();
  const board = grant.board;
  const input = {
    boardId: board.boardId,
    boardName: board.name,
    taskType: get("tool").value,
    model: currentModel()?.submitModel,
    ...formValues(),
    selectedOutputs: refs.map(({ boardOutputId, kind }) => ({
      boardOutputId,
      mediaType: kind,
    })),
  };
  await service().composeDraft({
    prompt:
      "Continue in this Topview Board using the following selection. Show the target and quote before submitting.\n" +
      JSON.stringify(input),
    context: get("prompt").value,
  });
  notice("Selection added to the Agent draft.");
}
async function upload(file) {
  if (!file) return;
  const ext = file.name.split(".").pop().toLowerCase();
  if (!["png", "jpg", "jpeg", "webp", "mp4", "mov"].includes(ext))
    throw new Error(file.name + " must be JPEG, PNG, WebP, MP4 or MOV.");
  if (!file.size) throw new Error(file.name + " is empty.");
  if (
    file.type &&
    ![
      "image/jpeg",
      "image/png",
      "image/webp",
      "video/mp4",
      "video/quicktime",
    ].includes(file.type)
  )
    throw new Error(file.name + " has an unsupported media type.");
  if (["png", "jpg", "jpeg", "webp"].includes(ext)) {
    const probe = element("img"),
      local = URL.createObjectURL(file);
    try {
      probe.src = local;
      await probe.decode();
    } catch {
      throw new Error(file.name + " is not a readable image.");
    } finally {
      URL.revokeObjectURL(local);
    }
  }
  const turn = epoch;
  notice("Uploading " + file.name + "…");
  const data = await call("upload", { extension: ext });
  const url = httpsUrl(data.uploadUrl);
  if (
    !url ||
    !(await fetch(url, { method: "PUT", body: file, credentials: "omit" })).ok
  )
    throw new Error("Upload failed for " + file.name);
  if (turn !== epoch) return;
  const result = await call("import", { storageKey: data.storageKey });
  taskPage = 1;
  await loadAssets();
  notice("Imported " + file.name);
  const id = result.boardTaskId || result.taskId;
  if (id) {
    const task = await call("task", { taskId: id, focus: true });
    const ref = outputs(task).find((o) => o.kind === "image");
    if (ref) {
      selected.set(ref.boardOutputId, ref);
      redrawSelection();
      invalidate();
    }
  }
}
async function price() {
  if (busy) return;
  busy = true;
  get("quote").disabled = true;
  invalidate();
  const turn = epoch;
  const payload = () =>
    quoteRequest(
      get("tool").value,
      currentModel(),
      get("prompt").value,
      formValues(),
      [...selected.values()],
    );
  try {
    const args = payload();
    const result = await call("quote", args);
    if (JSON.stringify(args) !== JSON.stringify(payload())) return;
    quote = result;
    get("estimate").textContent =
      "Required: " +
      result.requiredCredits +
      " credits · Available: " +
      result.availableCredits +
      (result.shortfallCredits ? " · Missing: " + result.shortfallCredits : "");
    get("submit").hidden = !result.canSubmit;
    notice("");
  } finally {
    busy = false;
    if (turn === epoch) get("quote").disabled = !currentModel();
  }
}
async function submit() {
  if (busy || !quote?.canSubmit) return;
  busy = true;
  get("submit").disabled = true;
  try {
    const id = quote.quoteId;
    let result;
    try {
      result = await call("submit", { quoteId: id });
    } catch (error) {
      if (error.message !== "Board changed.") renderPending({ quoteId: id });
      throw error;
    }
    await acceptSubmission(result);
  } finally {
    busy = false;
    get("submit").disabled = false;
  }
}
async function restoreForm(request) {
  const turn = epoch;
  if (!request || !Object.hasOwn(tools, request.taskType))
    throw new Error("Original tool unavailable.");
  get("tool").value = request.taskType;
  get("prompt").value = request.prompt || "";
  showView(true);
  await loadModels(request);
  if (turn !== epoch) throw new Error("Board changed.");
  selected.clear();
  const missing = [];
  for (const image of request.inputImages || []) {
    const token = image.boardOutputId;
    const match =
      typeof token === "string" &&
      /^([A-Za-z0-9_-]{1,64})\.out\.\d+$/.exec(token);
    if (!match) {
      missing.push("original input");
      continue;
    }
    try {
      const task = await call("task", { taskId: match[1] });
      const ref = outputs(task).find(
        (o) => o.boardOutputId === token && o.kind === "image",
      );
      if (ref) selected.set(token, ref);
      else missing.push(token);
    } catch (error) {
      if (
        [
          "Board changed.",
          "BOARD_ACCESS_UNAVAILABLE",
          "BOARD_GRANT_EXPIRED",
          "Board access changed.",
        ].includes(error.message)
      )
        throw error;
      missing.push(token);
    }
  }
  invalidate();
  redrawSelection();
  notice(
    missing.length
      ? "Select replacement references for: " + missing.join(", ")
      : "Original settings restored. Review the form for a new quote.",
  );
}
function renderPending(saved) {
  const panel = get("receipt");
  panel.hidden = false;
  panel.replaceChildren(
    element("h3", "Submission unconfirmed"),
    element(
      "p",
      "The previous request was interrupted. Retry the same submission to recover its status.",
    ),
    button("Retry original submission", () => retryPending(saved.quoteId)),
  );
}
async function retryPending(id) {
  if (busy) return;
  busy = true;
  try {
    const result = await call("submit", { quoteId: id });
    await acceptSubmission(result);
  } finally {
    busy = false;
  }
}
async function refreshReceipt() {
  const result = await call("receipt");
  renderReceipt(result);
}
function renderReceipt(result) {
  receipt = result;
  clearTimeout(receiptTimer);
  const panel = get("receipt");
  panel.hidden = false;
  panel.replaceChildren(element("h3", "Latest generation"));
  const outcome = creationOutcome(result);
  panel.append(element("p", outcome.message));
  for (const output of result.outputs || []) {
    const row = element("div");
    row.className = "board-row";
    row.append(
      element(
        "span",
        [
          output.fileName || output.boardTaskId || output.outputId,
          output.status || output.state,
          output.errorMessage,
        ]
          .filter(Boolean)
          .join(" · "),
      ),
    );
    const settlement = output.settlement;
    if (settlement?.status === "not_charged" && output.status === "success")
      row.append(element("small", "No credits charged."));
    else if (
      output.status === "success" &&
      settlement?.status !== "unknown" &&
      Number.isFinite(settlement?.chargedCredits) &&
      settlement.chargedCredits >= 0
    ) {
      row.append(
        element("small", "Charged: " + settlement.chargedCredits + " credits."),
      );
      if (settlement.refundedCredits > 0)
        row.append(
          element(
            "small",
            "Refunded: " + settlement.refundedCredits + " credits.",
          ),
        );
    }
    const refund = output.refund;
    if (refund?.status === "not_charged")
      row.append(element("small", "No credits charged."));
    if (
      Number.isFinite(refund?.refundedCredits) &&
      ["refunded", "partially_refunded"].includes(refund.status)
    )
      row.append(
        element("small", "Refunded: " + refund.refundedCredits + " credits."),
      );
    if (output.boardTaskId)
      row.append(
        button("View task", async () => {
          showView(false);
          await detail(output.boardTaskId, output.boardOutputId);
        }),
      );
    panel.append(row);
  }
  if (result.state === "needs_reconciliation" || outcome.active)
    panel.append(button("Refresh status", refreshReceipt));
  if (writable() && result.request)
    panel.append(
      button("Reuse generation settings", () => restoreForm(result.request)),
    );
  if (outcome.active)
    receiptTimer = setTimeout(() => perform(refreshReceipt), 7000);
}
async function acceptSubmission(result) {
  const outcome = creationOutcome(result);
  if (!outcome.submitted) {
    invalidate();
    get("receipt").hidden = true;
    showView(true);
    get("estimate").textContent = Number.isFinite(result.requiredCredits)
      ? "Required: " +
        result.requiredCredits +
        " credits · Available: " +
        result.availableCredits
      : "";
    notice(outcome.message);
    return;
  }
  invalidate();
  showView(false);
  taskPage = 1;
  renderReceipt(result);
  await loadAssets();
  const id = result.outputs?.[0]?.boardTaskId;
  if (id && detailDialog.open && currentTask?.boardTaskId === id) await detail(id, focusedOutput || unavailableOutput, {open:false,keepSequence:true});
  notice(outcome.message);
}
get("reconnect").onclick = () =>
  perform(async () => {
    const target = pendingOpen || recovery;
    if (target)
      await openBoard(
        target.boardId,
        target.taskId,
        target.boardOutputId,
        target.preferTarget,
      );
  });
window.addEventListener("topview:open-board", (e) => {
  if (typeof service()?.openWebsiteStudio === "function") {
    service().openWebsiteStudio("board", e.detail.boardId);
    return;
  }
  mode = "projects";
  perform(() => openBoard(e.detail.boardId));
});
for (const [value, label] of Object.entries(tools))
  get("tool").add(new Option(label, value));
for (const [id, fn] of Object.entries({
  "cancel-rename": () => {
    get("rename-form").hidden = true;
  },
  close: leavePage,
  "folders-tab": library.openFolders,
  "inspiration-tab": library.openInspiration,
  "documents-tab": library.openDocuments,
  "assets-tab": () => {
    showView(false);
    return loadAssets();
  },
  "create-tab": () => {
    showView(true);
    if (!models.length) return loadModels();
  },
  "pick-ref": () => {
    showView(false);
    return loadAssets();
  },
  draft: () => draft(),
  submit,
}))
  get(id).onclick = () => perform(fn);
for (const [id, fn] of Object.entries({
  "rename-form": async () => {
    const { name } = await call("rename", {
      name: get("board-name").value.trim(),
    });
    grant.board.name = name;
    get("title").textContent = name;
    get("rename-form").hidden = true;
    await loadAssets();
  },
  find: () => {
    boardPage = 1;
    boardPager.reset();
    return findBoards();
  },
  new: async () => {
    const submitButton = get("new").querySelector("button");
    if (submitButton.disabled) return;
    submitButton.disabled = true;
    try {
      const board = await call("create", { name: get("name").value.trim() });
      if (!board.boardId) throw new Error("Board creation failed.");
      get("name").value = "";
      await openBoard(board.boardId);
    } finally {
      submitButton.disabled = false;
    }
  },
  filter: () => {
    library.resetPage();
    taskPage = 1;
    assetPager.reset();
    return loadAssets();
  },
  form: price,
}))
  get(id).onsubmit = (event) => {
    event.preventDefault();
    perform(fn);
  };
get("tool").onchange = () => perform(() => loadModels());
get("model").onchange = () => {
  const old = formValues();
  parameters(old);
  const next = formValues();
  const changed = Object.keys(old)
    .filter((key) => old[key] !== next[key])
    .map((key) => key + " " + old[key] + " → " + (next[key] || "unavailable"));
  notice(
    changed.length
      ? "Model changed. Review " + changed.join(", ") + "."
      : "Model changed. Your supported settings are retained.",
  );
};
get("form").addEventListener("input", invalidate);
get("file").onchange = () => {
  const file = get("file").files[0];
  get("file").value = "";
  perform(() => upload(file));
};
detailDialog.addEventListener("cancel", event => {
  event.preventDefault();
  if(detailDialog.classList.contains("board-detail-enlarged")){detailDialog.classList.remove("board-detail-enlarged");get("detail-fit").hidden=true;get("detail-close").focus();}
  else closeDetail();
});
detailDialog.addEventListener("close", event => {
  if (event.target === detailDialog && !detailDialog.open) {detailTarget=null;pauseDetail();++detailRequest;}
});
get("detail-close").onclick = () => closeDetail();
get("detail-fit").onclick = () => {detailDialog.classList.remove("board-detail-enlarged");get("detail-fit").hidden=true;get("detail-close").focus();};
get("picker").addEventListener("focusout",()=>setTimeout(()=>{
  if(grant && !get("picker").hidden && !get("picker").contains(document.activeElement) && document.activeElement!==get("switch"))dismissPicker({focus:false});
}));
get("detail-prev").onclick = () => perform(()=>navigateDetail(-1));
get("detail-next").onclick = () => perform(()=>navigateDetail(1));
detailDialog.addEventListener("keydown", event => {
  if(event.altKey || event.ctrlKey || event.metaKey || event.shiftKey)return;
  if(event.key==="Escape" && detailDialog.classList.contains("board-detail-enlarged")){event.preventDefault();event.stopPropagation();get("detail-fit").click();return;}
  if (event.target.closest("input,textarea,select,video,audio,[contenteditable=true]")) return;
  if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
    event.preventDefault(); perform(()=>navigateDetail(event.key === "ArrowLeft" ? -1 : 1));
  }
});
let switchTimer = 0, ignoreSwitchClick = false, titlePress = 0, titleStart = null;
function togglePicker() {
  return get("picker").hidden ? picker(mode, Boolean(grant)) : dismissPicker();
}
function bindBoardTitleRename() {
  const title = get("title");
  const switcher = get("switch");
  switcher.addEventListener("click", (event) => {
    if (ignoreSwitchClick) { ignoreSwitchClick = false; event.preventDefault(); return; }
    if (event.detail > 1) return;
    const onTitle = event.target.closest("#bw-title");
    if (onTitle && grant) {
      clearTimeout(switchTimer);
      switchTimer = setTimeout(() => perform(togglePicker), 300);
      return;
    }
    perform(togglePicker);
  });
  title.addEventListener("dblclick", (event) => {
    event.preventDefault();
    event.stopPropagation();
    clearTimeout(switchTimer);
    ignoreSwitchClick = true;
    startRename();
  });
  title.addEventListener("pointerdown", (event) => {
    if (event.pointerType === "mouse" || !grant || !writable()) return;
    titleStart = { x: event.clientX, y: event.clientY };
    clearTimeout(titlePress);
    titlePress = setTimeout(() => {
      titlePress = 0;
      ignoreSwitchClick = true;
      clearTimeout(switchTimer);
      startRename();
    }, 550);
  });
  const cancelPress = (event) => {
    if (titleStart && event.type === "pointermove") {
      const dx = event.clientX - titleStart.x, dy = event.clientY - titleStart.y;
      if (dx * dx + dy * dy < 100) return;
    }
    clearTimeout(titlePress);
    titlePress = 0;
    titleStart = null;
  };
  title.addEventListener("pointerup", cancelPress);
  title.addEventListener("pointercancel", cancelPress);
  title.addEventListener("pointermove", cancelPress);
}
bindBoardTitleRename();
document.addEventListener("keydown", event => {
  if(dialog.hidden || detailDialog.open)return;
  if(event.key==="F2" && grant && writable() && !event.target.closest("input,textarea,select,[contenteditable=true]")){
    event.preventDefault();
    startRename();
    return;
  }
  if(event.key!=="Escape")return;
  if(!get("picker").hidden && grant){event.preventDefault();dismissPicker();}
});
document.addEventListener("click", event => {
  if(dialog.hidden || detailDialog.open)return;
  if(grant && !get("picker").hidden && !event.target.closest("#bw-picker,#bw-switch"))dismissPicker({focus:false});
});
document.addEventListener("click", (event) => {
  const entry = event.target.closest("[data-board-entry]");
  if (entry) {
    if (entry.dataset.boardEntry === "projects") {
      if (typeof service()?.openStudioInCodexBrowser === "function") {
        void requestOpenStudioInCodexBrowser("board", entry);
        return;
      }
      if (typeof service()?.openWebsiteStudio === "function") {
        service().openWebsiteStudio("board");
        return;
      }
    }
    const homePrompt = document.querySelector("#prompt")?.value.trim();
    if (homePrompt && !get("prompt").value.trim())
      get("prompt").value = homePrompt;
    perform(() => picker(entry.dataset.boardEntry));
  }
});
function followIntent(intent, source = "replay") {
  if (!intent?.boardId) return;
  // History restore must not auto-open a browser tab or the deprecated in-widget Board.
  if (source === "resume") return;
  const { boardId, boardTaskId, boardOutputId, navigationId } = intent;
  const target = JSON.stringify([boardId, boardTaskId, boardOutputId]);
  if (typeof navigationId === "string" && navigationId) {
    if (seenNavigations.has(navigationId)) return;
    seenNavigations.add(navigationId);
    if (seenNavigations.size > 32)
      seenNavigations.delete(seenNavigations.values().next().value);
  } else if (source !== "event" && target === lastIntentTarget) return;
  lastIntentTarget = target;
  perform(async () => {
    if (await openBoardProjectInHost(service(), boardId)) return;
    if (!service()?.boardCall) return;
    mode = "projects";
    closeDetail({restoreFocus:false});
    showDialog();
    dismissPicker({focus:false});
    const preferTarget = source !== "resume";
    try {
      if (grant?.board.boardId !== boardId) {
        await openBoard(boardId, boardTaskId, boardOutputId, preferTarget);
        return;
      }
      // Supersede older detail/restore work while keeping this Board's form and grant.
      ++epoch;
      ++modelRequest;
      ++detailRequest;
      pendingOpen = null;
      recovery = null;
      get("reconnect").hidden = true;
      get("title").textContent = grant.board.name || "Board";
      get("picker").hidden = true;
      get("space").hidden = false;
      get("rename-form").hidden = true;
      showView(false);
      notice(writable() ? "" : "Read-only Board");
      if (boardTaskId) await detail(boardTaskId, boardOutputId, {context:null});
      else {
        currentTask = null;
        focusedOutput = null; unavailableOutput = null;
        get("detail").replaceChildren();
        get("detail").hidden = true;
        await loadAssets();
      }
    } catch (error) {
      if (error.message !== "Board changed.")
        pendingOpen = {
          boardId,
          taskId: boardTaskId,
          boardOutputId,
          preferTarget,
        };
      throw error;
    }
  });
}
window.addEventListener("topview:board-intent", (event) =>
  followIntent(event.detail, "event"),
);
window.addEventListener("topview:services-installed", () =>
  followIntent(service()?.getBoardIntent?.()),
);
window.addEventListener("topview:services-ready", () =>
  perform(async () => {
    if (!service()?.boardCall) return;
    if (pendingOpen?.loading) return;
    if (!grant && (pendingOpen || recovery)) {
      const target = pendingOpen || recovery;
      await openBoard(
        target.boardId,
        target.taskId,
        target.boardOutputId,
        target.preferTarget,
      );
      return;
    }
    if (!grant && dialog.hidden) followIntent(await call("resume"), "resume");
  }),
);
followIntent(service()?.getBoardIntent?.());
