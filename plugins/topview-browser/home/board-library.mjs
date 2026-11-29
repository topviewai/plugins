import { httpsUrl, pageItems } from "./board-model.mjs";
import { t } from "./locale.mjs";

function node(tag, text) {
  const el = document.createElement(tag);
  if (text != null) el.textContent = String(text);
  return el;
}
const label = (key) => t("studios." + key);
function select(name, values, selected = "") {
  const el = node("select");
  el.setAttribute("aria-label", name);
  for (const [value, caption] of values) el.add(new Option(caption, value));
  el.value = selected;
  return el;
}

export function mountBoardLibrary({
  panel,
  call,
  perform,
  listAssets,
  showAssets,
  writable,
  usePreset,
}) {
  let mode = "",
    generation = 0,
    folderId = "",
    groups = [],
    cursor,
    pageLinks = {};
  let descendants = false,
    templatesPage = 1,
    kind = "image",
    collectionId = "",
    pending,
    mutation;
  const selection = new Set();
  const button = (caption, cb) => {
    const el = node("button", caption);
    el.type = "button";
    el.onclick = () => perform(cb);
    return el;
  };
  function row(...children) {
    const line = node("div");
    line.className = "board-row";
    line.append(...children);
    return line;
  }
  function leave() {
    ++generation;
    mode = "";
    folderId = "";
    groups = [];
    cursor = undefined;
    pageLinks = {};
    selection.clear();
    descendants = false;
    pending = null;
    mutation = null;
    panel.hidden = true;
    panel.replaceChildren();
  }
  function selectFolder(id) {
    ++generation;
    folderId = id;
    cursor = undefined;
    pageLinks = {};
    selection.clear();
    descendants = false;
    showAssets(true);
    renderFolders();
    return listAssets();
  }
  function groupPath(group) {
    const names = [],
      seen = new Set();
    while (group && !seen.has(group.groupId)) {
      seen.add(group.groupId);
      names.unshift(group.name);
      group = groups.find((item) => item.groupId === group.parentGroupId);
    }
    return names.join(" / ");
  }
  function folderControls(current) {
    const selectedGroup = (item) => item.groupId !== folderId && !item.isSystem;
    const options = groups
      .filter(selectedGroup)
      .map((item) => [item.groupId, groupPath(item)]);
    const controls = node("details");
    controls.append(node("summary", label("manageFolders")));
    const name = node("input");
    name.placeholder = label("folderName");
    name.setAttribute("aria-label", name.placeholder);
    name.maxLength = 100;
    const destination = select(label("destination"), [
      ["", label("root")],
      ...options,
    ]);
    const isDescendant = (id) => {
      const seen = new Set();
      while (id && !seen.has(id)) {
        if (id === folderId) return true;
        seen.add(id);
        id = groups.find((group) => group.groupId === id)?.parentGroupId;
      }
      return false;
    };
    const change = async (action) => {
      if (
        !writable() ||
        (action === "moveFolder" && isDescendant(destination.value))
      )
        return;
      const args = { action };
      if (action === "create" || action === "rename") {
        const text = name.value.trim();
        if (!text) {
          name.focus();
          return;
        }
        args.name = text;
      }
      if (action === "create" && folderId) args.parentGroupId = folderId;
      if (action === "rename" || action === "moveFolder") {
        args.groupId = folderId;
        args.version = current.version;
        if (action === "moveFolder" && destination.value)
          args.parentGroupId = destination.value;
      }
      if (["add", "move", "remove"].includes(action)) {
        if (
          (descendants && action !== "add") ||
          !selection.size ||
          (action !== "remove" && !destination.value)
        )
          return;
        args.groupId = action === "remove" ? folderId : destination.value;
        args.taskIds = [...selection].sort();
        if (action === "move") args.sourceGroupId = folderId;
      }
      const signature = JSON.stringify(args);
      if (mutation?.busy) return;
      if (mutation?.signature !== signature)
        mutation = { signature, requestId: crypto.randomUUID() };
      const request = mutation;
      request.busy = true;
      try {
        const result = await call("folderChange", {
          ...args,
          requestId: request.requestId,
        });
        if (mutation !== request) return;
        selection.clear();
        cursor = undefined;
        pending = result;
        mutation = null;
        await refreshFolders();
      } finally {
        if (mutation === request) request.busy = false;
      }
    };
    const titles = {
      create: "newFolder",
      rename: "renameFolder",
      moveFolder: "moveFolder",
      add: "addTasks",
      move: "moveTasks",
      remove: "removeTasks",
    };
    const action = (id) => button(label(titles[id]), () => change(id));
    if (!current?.isSystem) controls.append(row(name, action("create")));
    if (current && !current.isSystem) controls.append(action("rename"));
    controls.append(row(destination));
    const moveFolder = action("moveFolder");
    if (current && !current.isSystem) controls.append(moveFolder);
    const batch = row(action("add"));
    if (current && !current.isSystem && !descendants) {
      batch.append(action("move"));
      const remove = action("remove");
      remove.dataset.remove = "";
      batch.append(remove);
    }
    destination.dataset.destination = "";
    destination.onchange = () => {
      moveFolder.disabled = isDescendant(destination.value);
      updateSelection();
    };
    batch.dataset.taskActions = "";
    controls.append(batch);
    return controls;
  }
  function renderFolders() {
    panel.replaceChildren();
    const current = groups.find((item) => item.groupId === folderId);
    const up = button(current ? groupPath(current) : label("allAssets"), () =>
      selectFolder(current?.parentGroupId || ""),
    );
    const list = node("div");
    list.className = "board-grid";
    for (const item of groups.filter(
      (item) => (item.parentGroupId || "") === folderId,
    )) {
      const open = button(item.name, () => selectFolder(item.groupId));
      if (Number.isFinite(item.taskCount))
        open.append(node("small", item.taskCount));
      list.append(open);
    }
    if (!list.children.length) list.append(node("p", label("emptyFolders")));
    panel.append(row(node("h3", label("folders")), up), list);
    if (current) {
      const box = node("input");
      box.type = "checkbox";
      box.checked = descendants;
      box.onchange = () => {
        descendants = box.checked;
        cursor = undefined;
        selection.clear();
        renderFolders();
        perform(listAssets);
      };
      const toggle = node("label", label("includeDescendants"));
      toggle.prepend(box);
      panel.append(toggle);
    }
    if (writable()) panel.append(folderControls(current));
    if (pending) {
      const state = [
        pending.status,
        Number.isFinite(pending.total)
          ? (pending.succeeded ?? 0) + "/" + pending.total
          : "",
        pending.failed ? label("failed") + " " + pending.failed : "",
      ]
        .filter(Boolean)
        .join(" · ");
      const status = node("p", state);
      status.setAttribute("role", "status");
      panel.append(status);
      if (pending.operationId)
        panel.append(
          button(t("projects.reload"), async () => {
            const request = pending,
              turn = generation;
            const result = await call("folderOperation", {
              operationId: request.operationId,
            });
            if (turn !== generation || pending !== request) return;
            pending = result;
            await refreshFolders();
          }),
        );
    }
    updateSelection();
  }
  function updateSelection() {
    for (const el of panel.querySelectorAll("[data-task-actions] button"))
      el.disabled =
        !selection.size ||
        (!el.hasAttribute("data-remove") &&
          !panel.querySelector("[data-destination]")?.value);
  }
  async function retryable(turn, work, retry) {
    try {
      return await work();
    } catch (error) {
      if (turn !== generation) return;
      panel.replaceChildren(
        node("p", t("projects.loadFailed")),
        button(t("errors.retry"), retry),
      );
      throw error;
    }
  }
  async function refreshFolders() {
    const turn = ++generation;
    const result = await retryable(turn, () => call("folders"), refreshFolders);
    if (mode !== "folders" || turn !== generation) return;
    groups = Array.isArray(result?.groups) ? result.groups : [];
    if (!groups.some((g) => g.groupId === folderId)) folderId = "";
    renderFolders();
    await listAssets();
  }
  async function openFolders() {
    leave();
    mode = "folders";
    panel.hidden = false;
    showAssets(true);
    panel.append(node("p", t("projects.loading")));
    await refreshFolders();
  }
  async function inspirationDetail(id) {
    const turn = ++generation;
    panel.replaceChildren(node("p", t("projects.loading")));
    const data = await retryable(
      turn,
      () => call("inspiration", { kind, templateId: id }),
      () => inspirationDetail(id),
    );
    if (turn !== generation) return;
    panel.replaceChildren(
      button(t("workbench.back"), () => inspirations(false)),
    );
    if (!data || data.templateId !== id) {
      panel.append(node("p", label("empty")));
      return;
    }
    const preview = httpsUrl(data.videoUrl) || httpsUrl(data.coverUrl);
    if (preview) {
      const el = node(httpsUrl(data.videoUrl) ? "video" : "img");
      el.className = "studio-preview";
      el.src = preview;
      if (el.tagName === "VIDEO") {
        el.controls = true;
        el.preload = "metadata";
      } else el.alt = "";
      panel.append(el);
    }
    panel.append(node("p", data.prompt), node("small", data.model));
    if (writable() && data.prompt)
      panel.append(
        button(label("usePreset"), () =>
          usePreset({
            ...data.preset,
            prompt: data.prompt,
            taskType: data.preset?.taskType || data.taskType,
            model: data.preset?.model || data.model,
          }),
        ),
      );
  }
  async function inspirations(loadCollections = true) {
    const turn = ++generation,
      forKind = kind;
    panel.replaceChildren(node("p", t("projects.loading")));
    if (loadCollections) {
      const result = await retryable(
        turn,
        () => call("inspirationCollections", { kind }),
        inspirations,
      );
      if (turn !== generation) return;
      collections = Array.isArray(result?.collections)
        ? result.collections
        : [];
    }
    const result = await retryable(
      turn,
      () =>
        call("inspirations", {
          kind,
          ...(collectionId ? { collectionId } : {}),
          pageNo: templatesPage,
          pageSize: 12,
        }),
      () => inspirations(false),
    );
    if (turn !== generation) return;
    const media = select(
      label("media"),
      [
        ["image", t("hero.image.title")],
        ["video", t("hero.video.title")],
      ],
      forKind,
    );
    media.onchange = () => {
      kind = media.value;
      collectionId = "";
      templatesPage = 1;
      perform(inspirations);
    };
    const collection = select(
      label("collections"),
      [
        ["", t("motion.category.all")],
        ...collections.map((x) => [x.collectionId, x.collectionName]),
      ],
      collectionId,
    );
    collection.onchange = () => {
      collectionId = collection.value;
      templatesPage = 1;
      perform(() => inspirations(false));
    };
    const cards = node("div");
    cards.className = "board-grid";
    for (const template of pageItems(result)) {
      const card = button(
        template.prompt || template.model || template.templateId,
        () => inspirationDetail(template.templateId),
      );
      const cover = httpsUrl(template.coverUrl);
      if (cover) {
        const img = node("img");
        img.alt = "";
        img.loading = "lazy";
        img.src = cover;
        card.prepend(img);
      }
      cards.append(card);
    }
    if (!cards.children.length) cards.append(node("p", label("empty")));
    const prev = button(label("previous"), () => {
      templatesPage--;
      return inspirations(false);
    });
    const next = button(label("next"), () => {
      templatesPage++;
      return inspirations(false);
    });
    prev.disabled = templatesPage <= 1;
    next.disabled = templatesPage * 12 >= result.total;
    panel.replaceChildren(
      node("h3", label("inspiration")),
      row(media, collection),
      cards,
      row(prev, next),
    );
  }
  let documentCursor,
    documentHistory = [];
  async function documents(fileId) {
    if (!writable() || mode !== "documents") return;
    const turn = ++generation;
    panel.replaceChildren(node("p", t("projects.loading")));
    try {
      if (fileId !== undefined) {
        const detail = await call("document", { fileId });
        if (turn !== generation) return;
        const file = detail?.file;
        if (!file || String(file.id) !== String(fileId))
          throw Error("Unavailable document");
        panel.replaceChildren(
          button(t("workbench.back"), () => documents()),
          node("h3", file.fileName),
          node("p", file.contentType),
        );
        if (file.canPreview && typeof detail.text === "string") {
          const text = node("pre", detail.text);
          text.className = "studio-text";
          panel.append(text);
          if (detail.truncated) panel.append(node("small", label("truncated")));
        } else panel.append(node("p", label("noPreview")));
        return;
      }
      const result = await call(
        "documents",
        documentCursor ? { cursor: documentCursor } : {},
      );
      if (turn !== generation) return;
      const files = Array.isArray(result?.files) ? result.files : [];
      panel.replaceChildren(node("h3", label("documents")));
      const list = node("div");
      list.className = "board-grid";
      for (const file of files) {
        const item = button(file.fileName, () => documents(file.id));
        item.append(
          node(
            "small",
            [file.sessionTitle, file.createdAt].filter(Boolean).join(" · "),
          ),
        );
        list.append(item);
      }
      if (!files.length) list.append(node("p", label("empty")));
      const prev = button(label("previous"), () => {
        documentCursor = documentHistory.pop();
        return documents();
      });
      const next = button(label("next"), () => {
        documentHistory.push(documentCursor);
        documentCursor = result.nextCursor;
        return documents();
      });
      prev.disabled = !documentHistory.length;
      next.disabled = !result.nextCursor;
      panel.append(list, row(prev, next));
    } catch (error) {
      if (turn !== generation) return;
      panel.replaceChildren(
        node("p", t("projects.loadFailed")),
        button(t("errors.retry"), () => documents(fileId)),
      );
      if (
        ["BOARD_GRANT_EXPIRED", "BOARD_ACCESS_UNAVAILABLE"].includes(
          error?.message,
        )
      )
        throw error;
    }
  }
  let collections = [];
  return {
    // Navigation parameters only. Every restore reads through the current Board grant.
    snapshot() {
      return {mode,folderId,cursor,descendants,kind,templatesPage,collectionId,
        documentCursor,documentHistory:[...(documentHistory || [])]};
    },
    async restore(state) {
      leave();
      if (!state || !["folders","inspiration","documents"].includes(state.mode)) return false;
      if (state.mode === "documents" && !writable()) return false;
      mode = state.mode; panel.hidden = false;
      if (mode === "folders") {
        folderId=typeof state.folderId==="string"?state.folderId:"";
        cursor=state.cursor;descendants=Boolean(state.descendants);
        showAssets(true); await refreshFolders();
      } else if (mode === "inspiration") {
        kind=state.kind==="video"?"video":"image";templatesPage=Math.max(1,state.templatesPage||1);
        collectionId=state.collectionId||"";collections=[];showAssets(false);await inspirations();
      } else {
        documentCursor=state.documentCursor;documentHistory=[...(state.documentHistory||[])];
        showAssets(false);await documents();
      }
      return true;
    },
    leave,
    openFolders,
    refreshFolders,
    openDocuments() {
      if (!writable()) return;
      leave();
      mode = "documents";
      panel.hidden = false;
      documentHistory = [];
      documentCursor = undefined;
      showAssets(false);
      return documents();
    },
    openInspiration() {
      leave();
      mode = "inspiration";
      kind = "image";
      templatesPage = 1;
      collectionId = "";
      collections = [];
      panel.hidden = false;
      showAssets(false);
      return inspirations();
    },
    folderInput() {
      return mode === "folders" && folderId
        ? {
            groupId: folderId,
            includeDescendants: descendants,
            ...(cursor ? { cursor } : {}),
          }
        : null;
    },
    page(result) {
      pageLinks = result;
    },
    navigate(forward) {
      if (mode !== "folders" || !folderId) return false;
      cursor = forward ? pageLinks.nextCursor : pageLinks.previousCursor;
      return true;
    },
    resetPage() {
      cursor = undefined;
    },
    assetCard(task, card) {
      if (mode !== "folders" || !writable()) return card;
      const id = task.boardTaskId || task.taskId;
      if (!id) return card;
      const wrapper = node("div");
      const check = node("input");
      check.type = "checkbox";
      check.checked = selection.has(id);
      const tag = node("label", label("select"));
      tag.prepend(check);
      check.onchange = () => {
        if (check.checked) selection.add(id);
        else selection.delete(id);
        updateSelection();
      };
      wrapper.append(card, tag);
      return wrapper;
    },
  };
}
