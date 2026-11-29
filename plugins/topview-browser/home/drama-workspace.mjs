import { t } from "./locale.mjs";
import { localizeHomeError } from "./errors.mjs";
import { httpsUrl } from "./board-model.mjs";
import { requestOpenStudioInCodexBrowser } from "./codex-browser-open.mjs";

const service = () => window.topviewHomeServices;
const say = (key) => t("studios." + key);
const sections = ["outline", "script", "characters", "environments", "props"];
const el = (tag, value) => {
  const item = document.createElement(tag);
  if (value !== undefined && value !== null) item.textContent = String(value);
  return item;
};
const array = (value) => (Array.isArray(value) ? value : []);
const text = (value) => (typeof value === "string" ? value : "");
const dialog = el("dialog");
dialog.className = "board-dialog drama-workspace";
dialog.setAttribute("aria-labelledby", "dw-title");
const title = el("h2", "Drama Studio");
title.id = "dw-title";
const header = el("header"),
  body = el("section"),
  status = el("p");
status.setAttribute("role", "status");
function action(name, run) {
  const button = el("button", name);
  button.type = "button";
  button.onclick = () =>
    Promise.resolve()
      .then(run)
      .catch((error) => {
        if (dialog.open)
          status.textContent = localizeHomeError(error, {
            scope: "drama-workspace",
          });
      });
  return button;
}
function row(...children) {
  const r = el("div");
  r.className = "board-row";
  r.append(...children);
  return r;
}
function image(value, label) {
  const src = httpsUrl(value);
  if (!src) return null;
  const img = el("img");
  img.loading = "lazy";
  img.src = src;
  img.alt = label;
  img.className = "studio-preview";
  return img;
}
function paragraph(parent, value) {
  if (text(value)) parent.append(el("p", value));
}
function heading(parent, name) {
  parent.append(el("h3", name));
}
const close = action("← Home", () => dialog.close());
header.append(title, close);
dialog.append(header, status, body);
document.body.append(dialog);
let epoch = 0,
  pageNo = 1,
  query = "",
  version = "",
  selectedProject = "",
  section = "outline",
  episode = "",
  savedDraft;
dialog.addEventListener("close", () => {
  ++epoch;
  selectedProject = "";
  savedDraft = null;
});
function valid(turn) {
  return dialog.open && turn === epoch;
}
function loading() {
  body.replaceChildren();
  status.textContent = t("projects.loading");
}
function failed(error, retry) {
  status.textContent = localizeHomeError(error, {
    scope: "drama-workspace",
    fallback: "projects.loadFailed",
  });
  body.append(action(t("errors.retry"), retry));
}
function choices(name, options, current) {
  const select = el("select");
  select.setAttribute("aria-label", name);
  for (const [value, label] of options) select.add(new Option(label, value));
  select.value = current;
  return select;
}

async function listProjects() {
  const turn = ++epoch;
  selectedProject = "";
  episode = "";
  savedDraft = null;
  title.textContent = "Drama Studio";
  loading();
  const form = el("form");
  form.className = "board-row";
  const search = el("input");
  search.type = "search";
  search.value = query;
  search.maxLength = 160;
  search.placeholder = say("searchProjects");
  search.setAttribute("aria-label", search.placeholder);
  const filter = choices(
    say("version"),
    [
      ["", t("motion.category.all")],
      ["1", "V1"],
      ["2", "V2"],
    ],
    version,
  );
  const submit = el("button", say("search"));
  submit.type = "submit";
  const apply = () => {
    query = search.value.trim();
    version = filter.value;
    pageNo = 1;
    return listProjects();
  };
  filter.onchange = apply;
  form.onsubmit = (event) => {
    event.preventDefault();
    void apply();
  };
  form.append(search, filter, submit);
  const create = action(say("newProject"), async () => {
    await service().composeDraft({
      prompt:
        "Start a new Drama Studio project. Help me choose the story mode and confirm the script before producing any media.",
    });
    if (valid(turn)) status.textContent = t("composer.addedReview");
  });
  body.append(form, create);
  try {
    const result = await service().listDramaProjects({
      pageNo,
      pageSize: 15,
      ...(query ? { query } : {}),
      ...(version ? { studioVersion: Number(version) } : {}),
    });
    if (!valid(turn)) return;
    status.textContent = "";
    const list = el("div");
    list.className = "board-grid";
    for (const project of array(result.data)) {
      if (typeof project.projectId !== "string") continue;
      const btn = action(project.name || t("projects.untitled"), () => {
        selectedProject = project.projectId;
        section = "outline";
        episode = "";
        return readProject();
      });
      const covers = el("span");
      covers.className = "studio-covers";
      for (const url of array(project.coverUrls).slice(0, 4)) {
        const img = image(url, "");
        if (img) covers.append(img);
      }
      if (covers.children.length) btn.prepend(covers);
      btn.append(
        el(
          "small",
          ["V" + project.studioVersion, project.phase, project.updatedAt]
            .filter(Boolean)
            .join(" · "),
        ),
      );
      list.append(btn);
    }
    if (!list.children.length) list.append(el("p", t("projects.empty")));
    const prev = action(say("previous"), () => {
        pageNo--;
        return listProjects();
      }),
      next = action(say("next"), () => {
        pageNo++;
        return listProjects();
      });
    prev.disabled = pageNo <= 1;
    next.disabled = pageNo * 15 >= result.total;
    body.append(list, row(prev, next));
  } catch (error) {
    if (valid(turn)) failed(error, listProjects);
  }
}

function editor(parent, detail, field, value, expectedVersion, entityId) {
  if (
    !detail.permissions?.canEditSection ||
    detail.readOnly ||
    !Number.isInteger(expectedVersion)
  )
    return;
  const context = {
    projectId: detail.projectId,
    section,
    ...(entityId ? { entityId } : {}),
    ...(section === "script" && episode ? { episodeId: episode } : {}),
    field,
  };
  const identity = JSON.stringify(context);
  const edit = el("details"),
    summary = el("summary", say("edit") + " · " + say(field));
  edit.append(summary);
  const textarea = el("textarea");
  textarea.setAttribute("aria-label", summary.textContent);
  textarea.value =
    savedDraft?.identity === identity ? savedDraft.value : text(value);
  if (savedDraft?.identity === identity) edit.open = true;
  textarea.maxLength = 16000;
  const message = el("p");
  message.setAttribute("role", "status");
  let idempotencyKey, priorValue;
  textarea.oninput = () => {
    savedDraft = { identity, value: textarea.value };
  };
  const save = action(say("save"), async () => {
    const draft = textarea.value,
      turn = epoch;
    if (priorValue !== draft || !idempotencyKey) {
      idempotencyKey = crypto.randomUUID();
      priorValue = draft;
    }
    save.disabled = true;
    message.textContent = "";
    try {
      await service().updateDramaText({
        ...context,
        value: draft,
        expectedVersion,
        idempotencyKey,
      });
      if (!valid(turn)) return;
      savedDraft = null;
      const reloaded = await readProject();
      if (
        reloaded &&
        selectedProject === context.projectId &&
        section === context.section
      )
        status.textContent = say("saved");
    } catch (error) {
      if (!valid(turn)) return;
      savedDraft = { identity, value: draft };
      message.textContent = say("editFailed");
    } finally {
      save.disabled = false;
    }
  });
  edit.append(
    textarea,
    row(
      save,
      action(t("projects.reload"), () => {
        savedDraft = { identity, value: textarea.value };
        return readProject();
      }),
    ),
    message,
  );
  parent.append(edit);
}
function field(parent, data, key, detail, version, id) {
  if (
    text(data?.[key]) ||
    (detail?.permissions?.canEditSection && Number.isInteger(version))
  ) {
    const group = el("div");
    group.className = "studio-field";
    group.append(el("strong", say(key)));
    paragraph(group, data[key]);
    if (detail) editor(group, detail, key, data[key], version, id);
    parent.append(group);
  }
}
function hookContent(parent, hook) {
  if (!hook) return;
  paragraph(parent, hook.endingHook);
  paragraph(parent, hook.nextEpisodePickup);
  for (const q of array(hook.questions)) paragraph(parent, q.content);
}
function richText(parent, value) {
  if (typeof value === "string") {
    paragraph(parent, value);
    return;
  }
  if (Array.isArray(value)) {
    for (const entry of value) richText(parent, entry);
    return;
  }
  if (!value || typeof value !== "object") return;
  // Native story documents can contain structured prose or rich-text nodes.
  if (typeof value.text === "string") {
    paragraph(parent, value.text);
    return;
  }
  if (Array.isArray(value.content)) {
    richText(parent, value.content);
    return;
  }
  for (const [key, part] of Object.entries(value)) {
    if (
      part == null ||
      [
        "id",
        "type",
        "attrs",
        "marks",
        "version",
        "order",
        "schemaVersion",
      ].includes(key)
    )
      continue;
    const content = el("div");
    richText(content, part);
    if (content.childNodes.length) {
      const label = key
        .replace(/([a-z])([A-Z])/g, "$1 $2")
        .replaceAll("_", " ");
      parent.append(el("strong", label), content);
    }
  }
}
function renderOutline(out, detail) {
  const outline = detail.outline || {};
  for (const key of [
    "logline",
    "plotSynopsis",
    "coreExpectation",
    "storyBible",
  ]) {
    const value = outline[key];
    if (value && typeof value === "object") {
      heading(out, say(key));
      richText(out, value);
    } else
      field(
        out,
        outline,
        key,
        detail,
        ["plotSynopsis", "coreExpectation"].includes(key)
          ? outline.fieldVersions?.[key]
          : undefined,
      );
  }
  for (const arc of array(outline.arcSummaries))
    paragraph(
      out,
      typeof arc === "string"
        ? arc
        : arc.summary || arc.description || arc.content,
    );
  if (array(detail.episodes).length) {
    heading(out, say("episodes"));
    for (const ep of detail.episodes) {
      const open = action(
        ep.title || say("episode") + " " + ep.episodeNumber,
        () => {
          section = "script";
          episode = ep.episodeId;
          savedDraft = null;
          return readProject();
        },
      );
      out.append(open);
      paragraph(out, ep.synopsis);
    }
  }
  if (array(outline.hookChain).length) {
    heading(out, say("hooks"));
    for (const hook of outline.hookChain) {
      out.append(el("strong", say("episode") + " " + hook.episodeNumber));
      hookContent(out, hook);
    }
  }
}
function renderScript(out, detail) {
  const script = detail.script || {};
  const options = array(detail.episodes).map((ep) => [
    ep.episodeId,
    ep.title || say("episode") + " " + ep.episodeNumber,
  ]);
  episode = script.episodeId || episode || options[0]?.[0] || "";
  if (options.length) {
    const picker = choices(say("episodes"), options, episode);
    picker.onchange = () => {
      episode = picker.value;
      savedDraft = null;
      void readProject();
    };
    out.append(picker);
  }
  const scenes = array(script.scenes);
  if (scenes.length) heading(out, say("scenes"));
  for (const scene of scenes) {
    out.append(el("strong", say("scene") + " " + scene.sceneNumber));
    paragraph(out, scene.content);
    const lines = text(scene.content).split(/\r?\n/);
    for (const [index, segment] of array(scene.segments).entries()) {
      const { startLine, endLine, durationSeconds, sceneContentVersion } =
        segment;
      const range =
        Number.isInteger(startLine) &&
        startLine > 0 &&
        Number.isInteger(endLine) &&
        endLine >= startLine;
      const info = [say("beat") + " " + (index + 1)];
      if (range)
        info.push(t("studios.lineRange", { start: startLine, end: endLine }));
      if (durationSeconds != null)
        info.push(t("studios.seconds", { count: durationSeconds }));
      const shot = el("details");
      shot.className = "studio-entity";
      shot.append(el("summary", info.join(" · ")));
      if (
        range &&
        endLine <= lines.length &&
        (sceneContentVersion == null ||
          sceneContentVersion === scene.contentVersion)
      )
        paragraph(shot, lines.slice(startLine - 1, endLine).join("\n"));
      out.append(shot);
    }
  }
  const beats = script.threeLayerMigrated ? [] : array(script.beats);
  if (beats.length) heading(out, say("beats"));
  for (const beat of beats) {
    out.append(el("strong", say("beat") + " " + beat.beatNumber));
    paragraph(out, beat.dramaticFunction);
    paragraph(out, beat.content);
    for (const line of array(beat.dialogueLines))
      paragraph(
        out,
        [line.characterName, line.text].filter(Boolean).join(" — "),
      );
    if (!script.threeLayerMigrated)
      editor(out, detail, "content", beat.content, beat.version, beat.beatId);
  }
  if (!scenes.length && !beats.length) out.append(el("p", say("empty")));
}
function renderEntities(out, detail) {
  const records = array(detail[section]);
  if (!records.length) out.append(el("p", say("empty")));
  for (const item of records) {
    const card = el("details");
    card.className = "studio-entity";
    card.append(el("summary", item.name || item.id));
    const pic = image(item.selectedImageUrl, item.name || "");
    if (pic) card.append(pic);
    for (const key of section === "characters"
      ? ["name", "appearance", "role", "speechStyle", "characterArc"]
      : ["name", "description"])
      field(card, item, key, detail, item.version, item.id);
    for (const look of array(item.looks)) {
      heading(card, look.label || say("look"));
      paragraph(card, look.prompt);
      const preview = image(look.selectedImageUrl, look.label || "");
      if (preview) card.append(preview);
    }
    out.append(card);
  }
}
async function readProject() {
  const projectId = selectedProject;
  const turn = ++epoch;
  loading();
  body.append(action(t("workbench.back"), listProjects));
  try {
    const detail = await service().getDramaWorkspace({
      projectId,
      section,
      ...(section === "script" && episode ? { episodeId: episode } : {}),
    });
    if (!valid(turn)) return;
    if (detail.projectId !== projectId || detail.section !== section)
      throw Error("Invalid workspace response");
    status.textContent = "";
    title.textContent = detail.name || t("projects.untitled");
    const versionLabel =
      "V" +
      detail.studioVersion +
      (detail.readOnly ? " · " + say("readOnly") : "");
    const open = action(t("workbench.openProject"), () =>
      service().openDramaProject(projectId),
    );
    body.append(row(el("span", versionLabel), open));
    if (detail.permissions?.canUseV2Tools)
      body.append(
        action(t("composer.addToCodex"), async () => {
          await service().composeDraft({
            prompt:
              "Continue in Drama Studio project " +
              projectId +
              " (" +
              detail.name +
              "). Review the " +
              section +
              " together before changing the project.",
          });
          if (valid(turn)) status.textContent = t("composer.addedReview");
        }),
      );
    const nav = row();
    nav.setAttribute("aria-label", "Drama Studio");
    for (const key of sections) {
      const button = action(say(key), () => {
        section = key;
        savedDraft = null;
        return readProject();
      });
      button.setAttribute("aria-pressed", String(key === section));
      nav.append(button);
    }
    body.append(nav);
    const out = el("article");
    out.className = "studio-content";
    if (section === "outline") renderOutline(out, detail);
    else if (section === "script") renderScript(out, detail);
    else renderEntities(out, detail);
    if (!out.children.length) out.append(el("p", say("empty")));
    body.append(out);
    return true;
  } catch (error) {
    if (valid(turn)) failed(error, readProject);
  }
}
document.querySelector("#drama-studio-start").onclick = (event) => {
  const button = event?.currentTarget;
  if (typeof service()?.openStudioInCodexBrowser === "function") {
    void requestOpenStudioInCodexBrowser("drama", button);
    return;
  }
  if (typeof service()?.openWebsiteStudio === "function") {
    service().openWebsiteStudio("drama");
    return;
  }
  if (!dialog.open) dialog.showModal();
  pageNo = 1;
  query = "";
  version = "";
  void listProjects();
};
