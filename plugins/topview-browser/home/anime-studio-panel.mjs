// Copied from the MCP gateway (3616f709) by scripts/sync-anime-studio.mjs. Change it there.
import packaged from "./anime-studio-data.mjs";

export default (({el, language, callTool, storeFile, readFile, sendTask, showSent, showNotice, uploadMessage, optionPicker, ratioMark, drawRatio, title}) => {
  const data = packaged;
  const MEDIA = "https://topview-frontend.topviewai.app/", CLIPS = MEDIA + "template/app/employee-uploads/batch/creative-preset-anime-";
  const STYLES = "topview_list_creative_presets", STYLE_GROUP = "anime-studio";
  const LOGOS = {seedance: "bytedance-color", kling: "kling", gemini: "gemini-color", qwen: "qwen", minimax: "minimax-color", vidu: "vidu",
    grok: "grok", sandai: "sandai", flux: "flux", topview: "topview-t1"};
  const WHITE_LOGOS = ["grok", "flux"];
  const TEMPOS = {oneTake: "one continuous take without cuts", slow: "slow, lingering shots", steady: "steady, evenly paced cuts",
    fast: "fast cuts with energetic camera moves", rapid: "rapid-fire cuts at peak intensity"};
  const SPOKEN = ["japanese", "english", "chinese", "korean", "none"];
  // Longer than one clip, the agent makes several and joins them, up to this.
  const LONGEST = 600, LONGER = [60, 120, 180, 300];
  const IMAGE_TYPES = ["image/png", "image/jpeg", "image/webp"];
  // Shown until the backend answers, and in hosts that let no card run tools.
  const DEFAULT_MODEL = {name: "Kling 4.5 Preview", maker: "kling", ratios: ["16:9", "9:16", "1:1", "4:3", "3:4", "21:9"], min: 3, max: 45, images: 2, frames: true};

  const copy = () => data.copy[language()] || data.copy.en;
  let styles = data.styles.map(({cover, clip, ...style}) => ({...style, cover: CLIPS + cover, clip: CLIPS + clip}));
  const packed = new Map(data.styles.map((style, at) => [style.id, {group: style.group, prompt: style.prompt, name: locale => data.copy[locale]?.names[at]}]));
  // The console has no names in some of the card's languages and gives the English one, where the packaged name is better.
  function styleName({id, name, locale}) {
    const own = packed.get(id), current = own?.name(language()) || own?.name("en");
    return name && locale === language() && name !== own?.name("en") ? name : current || name;
  }
  const isChinese = () => language().startsWith("zh");
  function lengthText(seconds) {
    const minutes = Math.floor(seconds / 60), rest = seconds % 60;
    const units = !isChinese() ? ["m", "s"] : rest ? [" 分", " 秒"] : [language() === "zh-TW" ? " 分鐘" : " 分钟"];
    return [minutes && minutes + units[0], rest && rest + units[1]].filter(Boolean).join(" ");
  }
  const icon = path => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg>`;
  const hovers = matchMedia("(hover: hover)"), calm = matchMedia("(prefers-reduced-motion: reduce)");

  const film = {style: null, model: DEFAULT_MODEL, ratio: "16:9", seconds: 15, tempo: "", spoken: ""};
  const files = [];
  let models = [], group = "", settled = Promise.resolve(), described = Promise.resolve(), asked = 0, stylesIn = "";

  const main = document.querySelector("main");
  const view = el("section", "as");
  view.hidden = true;
  const press = (className, label, action) => {
    const node = el("button", className, label);
    node.type = "button";
    node.onclick = action;
    return node;
  };

  // ---- The request ----
  const back = press("as-back", "", close), heading = el("h2");
  back.innerHTML = icon("m15 6-6 6 6 6");
  const head = el("header", "as-head");
  head.append(back, heading);
  const box = el("div", "as-box"), shelf = el("div", "as-files"), idea = el("textarea", "as-idea"), tools = el("div", "as-tools");
  idea.rows = 2;
  idea.maxLength = 10000;
  const picker = el("input");
  Object.assign(picker, {type: "file", multiple: true, hidden: true, accept: IMAGE_TYPES.join(",")});
  // The packaged prompt box reads every file field of the page first and sends the event again.
  picker.addEventListener("change", () => {addFiles([...picker.files]);picker.value = "";});
  const add = press("as-add", "", () => picker.click());
  add.innerHTML = icon("M12 5v14M5 12h14");
  const send = press("as-send", "", submit);
  send.innerHTML = icon("M12 19V5m-6 6 6-6 6 6");
  const look = press("as-look", "", () => pickStyle(null)), lookCover = el("img"), lookName = el("span");
  lookCover.alt = "";
  look.append(lookCover, lookName);
  look.insertAdjacentHTML("beforeend", icon("m7 7 10 10M17 7 7 17"));

  function chip(key, {mark, text, options, pick, panel}) {
    const node = el("button", "ph-setting"), label = el("span");
    node.type = "button";
    node.setAttribute("aria-haspopup", panel ? "true" : "listbox");
    node.setAttribute("aria-expanded", "false");
    const front = mark ? el("span", "as-mark") : null;
    node.append(...front ? [front] : [], label);
    node.insertAdjacentHTML("beforeend", icon("m6 9 6 6 6-6"));
    node.onclick = () => optionPicker.open(node, panel ? {label: copy()[key], look: "slider", ...panel()}
      : {label: copy()[key], look: "list", ...options(), pick(value) {pick(value);draw();}});
    return {node, draw() {
      label.textContent = text();
      front?.replaceChildren(mark());
      node.disabled = !panel && options().options.length < 2;
      node.title = copy()[key];
      node.setAttribute("aria-label", copy()[key] + " " + text());
    }};
  }
  function logo(maker) {
    const badge = el("span", "as-logo");
    if (!LOGOS[maker]) return badge;
    const picture = el("img");
    picture.alt = "";
    picture.onerror = () => picture.remove();
    picture.src = MEDIA + "aigc-web/public/ai-creation/ai-video/model-logo/" + LOGOS[maker] + ".png";
    badge.toggleAttribute("data-white", WHITE_LOGOS.includes(maker));
    badge.append(picture);
    return badge;
  }
  // The first entry leaves the choice to the agent.
  const optional = (key, names) => () => ({value: film[key], options: [{value: "", text: copy().auto},
    ...Object.keys(names()).map(id => ({value: id, text: names()[id]}))]});
  const chips = [
    chip("model", {mark: () => logo(film.model.maker), text: () => film.model.name, pick: useModel,
      options: () => ({value: film.model.name, options: (models.length ? models : [DEFAULT_MODEL])
        .map(({name, maker}) => ({value: name, text: name, mark: () => logo(maker)}))})}),
    chip("ratio", {mark: () => drawRatio(el("span", "ph-ratio"), film.ratio, 13), text: () => film.ratio, pick: value => {film.ratio = value;},
      options: () => ({value: film.ratio, options: film.model.ratios.map(value => ({value, text: value, mark: () => ratioMark(value)}))})}),
    chip("duration", {text: () => lengthText(film.seconds), panel: lengthPanel}),
    chip("tempo", {text: () => copy().tempos[film.tempo] || copy().tempo, pick: value => {film.tempo = value;}, options: optional("tempo", () => copy().tempos)}),
    chip("language", {text: () => copy().languages[film.spoken] || copy().language, pick: value => {film.spoken = value;},
      options: optional("spoken", () => copy().languages)})
  ];
  const settings = el("div", "as-settings");
  settings.append(add, look, ...chips.map(item => item.node));
  tools.append(settings, send);
  box.append(shelf, idea, tools, picker);

  const fitLength = seconds => Math.min(LONGEST, Math.max(film.model.min, Math.round(seconds)));
  // Type any length, slide within one clip, or tap a longer one.
  function lengthPanel() {
    let commit = () => {};
    return {done: () => commit(), build(panel) {
      const {min, max} = film.model, typed = el("input", "as-length-typed"), slider = el("input", "tv-length-input");
      const field = el("label", "as-length-field"), range = el("span", "as-length-range", lengthText(min) + " – " + lengthText(LONGEST));
      Object.assign(typed, {type: "text", inputMode: "numeric", maxLength: 3});
      Object.assign(slider, {type: "range", min, max, step: 1});
      for (const input of [typed, slider]) input.setAttribute("aria-label", copy().duration);
      field.append(typed, el("span", "", isChinese() ? " 秒" : "s"), range);
      const ends = el("div", "tv-length-ends");
      ends.append(el("span", "", lengthText(min)), el("span", "", lengthText(max)));
      const longer = el("div", "as-longer"), presets = LONGER.filter(seconds => seconds > max).map(seconds => {
        const node = press("", lengthText(seconds), () => set(seconds));
        node.value = seconds;
        return node;
      });
      longer.append(...presets);
      const note = el("p", "as-length-note", copy().longer);
      function show(typing) {
        if (!typing) typed.value = film.seconds;
        typed.style.width = Math.max(1, typed.value.length) + "ch";
        const inClip = Math.min(film.seconds, max);
        slider.value = inClip;
        slider.setAttribute("aria-valuetext", lengthText(inClip));
        slider.style.setProperty("--done", (max > min ? (inClip - min) / (max - min) * 100 : 100) + "%");
        for (const node of presets) node.setAttribute("aria-pressed", String(Number(node.value) === film.seconds));
        note.toggleAttribute("data-on", film.seconds > max);
      }
      function set(seconds, typing) {
        film.seconds = fitLength(seconds);
        show(typing);
        draw();
      }
      typed.oninput = () => {
        typed.value = typed.value.replace(/\D/g, "");
        if (Number(typed.value)) set(Number(typed.value), true);
        else show(true);
      };
      commit = () => show();
      typed.onblur = commit;
      typed.onfocus = () => typed.select();
      typed.onkeydown = event => {
        if (event.key !== "Enter") return;
        event.preventDefault();
        event.stopPropagation();
        optionPicker.close(true);
      };
      slider.oninput = () => set(Number(slider.value));
      panel.append(field, slider, ends, note, longer);
      show();
      return hovers.matches ? typed : slider;
    }};
  }

  // ---- Models, read when the view opens ----
  const askModels = async req => (await callTool("topview_get_card_models", {req}))?.models || [];
  async function loadModels() {
    const count = files.length, now = ++asked;
    const task = !count ? "text_to_video" : count < 3 ? "image_to_video" : "omni_reference";
    const found = await askModels({taskType: task, ...count ? {images: count} : {}});
    if (now !== asked) return;
    const same = model => model.name === DEFAULT_MODEL.name;
    models = [...found.filter(same), ...found.filter(model => !same(model))];
    draw();
  }
  function useModel(name) {
    const picked = models.find(model => model.name === name) || DEFAULT_MODEL;
    film.model = {...film.model, name, id: picked.id, maker: picked.maker};
    settled = readModel(name).catch(error => console.warn("[Topview home] model", error?.message));
  }
  // One model has a row per task: ratios and lengths from text, how many pictures it takes from the other two.
  async function readModel(name) {
    const read = taskType => askModels({taskType, model: name}).then(rows => rows[0]).catch(() => null);
    const [text, frames, mixed] = await Promise.all(["text_to_video", "image_to_video", "omni_reference"].map(read));
    if (film.model.name !== name) return;
    const {options} = text || frames || mixed || {};
    if (!options) return;
    const lengths = (options.duration || []).map(Number).filter(value => value > 0), ratios = (options.aspectRatio || []).filter(value => value.includes(":"));
    film.model = {...film.model, ratios: ratios.length ? ratios : DEFAULT_MODEL.ratios, images: Math.max(frames ? frames.endFrame ? 2 : 1 : 0, mixed?.referenceRules?.maxImages || 0),
      frames: !mixed, // Its pictures are the first and the last frame.
      ...lengths.length ? {min: Math.min(...lengths), max: Math.max(...lengths)} : {}};
    if (!film.model.ratios.includes(film.ratio)) film.ratio = film.model.ratios.includes("16:9") ? "16:9" : film.model.ratios[0];
    film.seconds = fitLength(film.seconds);
    draw();
  }

  // ---- Pictures ----
  async function addFiles(picked) {
    for (const file of picked.filter(item => IMAGE_TYPES.includes(item.type)).slice(0, film.model.images - files.length)) {
      const item = {file, node: el("div", "as-file"), picture: el("img"), state: press("as-file-state", "", () => item.failed && upload(item))};
      item.picture.alt = file.name;
      const remove = press("as-file-remove", "×", () => {
        files.splice(files.indexOf(item), 1);
        item.node.remove();
        filesChanged();
      });
      item.remove = remove;
      item.node.append(item.picture, item.state, remove);
      files.push(item);
      shelf.append(item.node);
      readFile(file).then(() => {item.picture.src = URL.createObjectURL(file);});
      upload(item);
    }
    filesChanged();
  }
  function filesChanged() {
    draw();
    loadModels().catch(() => {});
  }
  // The fileId lets a confirmation card show the picture; everything that is made from it takes the storageKey.
  function upload(item) {
    const keys = ["fileId", "storageKey"], parts = keys.map(() => 0);
    item.failed = false;
    showProgress(item, 0);
    item.stored = Promise.all(keys.map((key, at) => storeFile(item.file, key, part => {
      parts[at] = part;
      showProgress(item, (parts[0] + parts[1]) / 2);
    }))).then(([fileId, storageKey]) => {
      item.state.hidden = true;
      return {fileId, storageKey};
    });
    item.stored.catch(error => {
      item.failed = true;
      item.state.innerHTML = icon("M20 11a8 8 0 1 0-2.3 6M20 5v6h-6");
      item.state.title = uploadMessage(error);
      item.state.setAttribute("aria-label", item.state.title);
    });
  }
  function showProgress(item, part) {
    item.state.hidden = false;
    item.state.title = "";
    item.state.textContent = Math.round(part * 100) + "%";
  }
  view.addEventListener("dragover", event => {if ([...event.dataTransfer?.types || []].includes("Files")) event.preventDefault();});
  view.addEventListener("drop", event => {
    if (!event.dataTransfer?.files.length) return;
    event.preventDefault();
    addFiles([...event.dataTransfer.files]);
  });
  idea.addEventListener("paste", event => {
    const pasted = [...event.clipboardData?.files || []];
    if (!pasted.length || event.clipboardData.types.includes("text/plain")) return;
    event.preventDefault();
    addFiles(pasted);
  });

  // ---- Sending ----
  // The website hands an agent the same words, in the reader's language. A style keeps its English description:
  // that is what the video model reads.
  function request(stored) {
    const {message, ...names} = copy(), colon = /^(zh|ja)/.test(language()) ? "：" : ": ";
    const line = (name, value) => name + colon + value, {model, style, seconds} = film;
    const fill = (text, values) => text.replace(/\{\{(\w+)\}\}/g, (match, name) => values[name] ?? match);
    return [
      message.make,
      idea.value.trim(),
      [
        ...stored.map((ids, at) => `@Image${at + 1} =${model.frames ? [" role=first", " role=last"][at] : ""} mime_type=${files[at].file.type} fileId=${ids.fileId} storageKey=${ids.storageKey}`),
        style && line(names.style, [styleName(style), style.prompt].filter(Boolean).join(". ")),
        film.tempo && line(names.tempo, names.tempos[film.tempo] + ". " + TEMPOS[film.tempo]),
        film.spoken && line(message.spoken, names.languages[film.spoken]),
        line(names.model, model.id && model.id !== model.name ? `${model.name} (${model.id})` : model.name),
        line(names.ratio, film.ratio),
        line(names.duration, seconds + "s")
      ].filter(Boolean).join("\n"),
      [message.design, seconds > model.max && fill(message.long, {model: model.name, max: model.max, seconds}), message.finish].filter(Boolean).join("\n")
    ].join("\n\n");
  }
  async function submit() {
    if (!idea.value.trim()) return idea.focus();
    if (send.getAttribute("aria-busy") === "true") return;
    send.setAttribute("aria-busy", "true");
    try {
      await Promise.all([settled, described]);
      let stored;
      try {stored = await Promise.all(files.map(item => item.stored));} catch (error) {return showNotice(uploadMessage(error));}
      if (await sendTask(request(stored))) showSent(send);
    } finally {send.removeAttribute("aria-busy");}
  }
  idea.addEventListener("keydown", event => {
    if (event.key !== "Enter" || !(event.metaKey || event.ctrlKey) || event.isComposing) return;
    event.preventDefault();
    submit();
  });
  idea.addEventListener("input", draw);

  // ---- Styles ----
  async function loadStyles() {
    const locale = language(), rows = [];
    if (stylesIn === locale) return;
    stylesIn = locale;
    try {
      let cursor;
      do {
        // Claude hands a card no result over 30K characters, so the descriptions stay out and the pages are short.
        const page = await callTool(STYLES, {req: {category: "style", group: STYLE_GROUP, detail: "covers", language: locale, pageSize: 50, ...cursor && {cursor}}});
        rows.push(...page?.presets || []);
        cursor = page?.nextCursor;
      } while (cursor);
    } catch (error) {
      if (stylesIn === locale) stylesIn = ""; // Read again when the view opens next.
      throw error;
    }
    // A backend that does not know the group yet answers with every style there is, and with their descriptions.
    if (!rows.length || rows.some(row => row.prompt) || locale !== language()) return;
    const before = new Map(styles.map(style => [style.id, style]));
    styles = rows.map(({presetId: id, name, coverUrl: cover, videoUrl: clip}) => {
      const known = before.get(id), {group, prompt} = packed.get(id) || {};
      if (known && known.cover === cover && known.clip === clip) return Object.assign(known, {name, locale});
      watcher?.unobserve(tiles.get(id)?.node || view);
      tiles.delete(id);
      return {id, group, prompt, ...known, name, locale, cover, clip};
    });
    film.style &&= styles.find(style => style.id === film.style.id) || film.style;
    drawWall();
    draw();
  }
  // What the video model reads, as the console has it now.
  async function describe(style) {
    const found = await callTool(STYLES, {req: {category: "style", group: STYLE_GROUP, search: style.id}});
    const row = found?.presets?.find(({presetId}) => presetId === style.id);
    if (row?.prompt) style.prompt = row.prompt;
  }
  const wallTitle = el("h3"), groups = el("div", "ph-tabs as-groups"), wall = el("div", "as-wall"), grid = el("div", "as-grid");
  wall.tabIndex = -1;
  wall.append(grid);
  const tabs = ["", ...data.groups].map(id => {
    const tab = press("ph-tab", "", () => {
      group = id;
      wall.scrollTop = 0;
      drawWall();
    });
    tab.dataset.group = id;
    groups.append(tab);
    return tab;
  });
  const tiles = new Map(); // Each style's tile, made once.
  // A clip plays while its tile is in sight and is let go when it leaves. The cover stays for those who asked for
  // less motion or less data.
  function play(tile) {
    const {video, style} = tile;
    const wanted = style.clip && tile.visible && !view.hidden && !document.hidden && !calm.matches && !navigator.connection?.saveData;
    if (wanted) {
      if (!video.hasAttribute("src")) video.src = style.clip;
      if (video.paused) video.play().catch(() => {});
    } else if (video.hasAttribute("src")) {
      video.pause();
      tile.node.classList.remove("ph-playing");
      video.removeAttribute("src");
      video.load();
    }
  }
  const watcher = typeof IntersectionObserver === "function" ? new IntersectionObserver(entries => {
    for (const entry of entries) {
      const tile = tiles.get(entry.target.dataset.style);
      tile.visible = entry.isIntersecting;
      play(tile);
    }
  }) : null;
  const playAll = () => tiles.forEach(play);
  document.addEventListener("visibilitychange", playAll);
  calm.addEventListener?.("change", playAll);
  function tileOf(style) {
    if (tiles.has(style.id)) return tiles.get(style.id);
    const node = press("as-style", "", () => pickStyle(film.style === style ? null : style));
    const screen = el("span", "ph-screen"), cover = el("img"), video = el("video"), name = el("span", "as-style-name");
    node.dataset.style = style.id;
    cover.alt = "";
    cover.loading = "lazy";
    cover.src = style.cover;
    video.muted = video.defaultMuted = video.playsInline = video.loop = video.disablePictureInPicture = true;
    video.preload = "none";
    video.setAttribute("aria-hidden", "true");
    video.onplaying = () => node.classList.add("ph-playing");
    screen.append(cover, video);
    screen.insertAdjacentHTML("beforeend", `<span class="as-check">${icon("m5 12.5 4.5 4.5L19 7.5")}</span>`);
    node.append(screen, name);
    const tile = {style, node, video, name, visible: false};
    tiles.set(style.id, tile);
    watcher?.observe(node);
    return tile;
  }
  function pickStyle(style) {
    film.style = style;
    if (style) described = describe(style).catch(error => console.warn("[Topview home] style", error?.message));
    draw();
    if (style && hovers.matches && !idea.value) idea.focus({preventScroll: true});
  }
  function drawWall() {
    const {all, groups: names} = copy();
    tabs.forEach((tab, at) => {
      tab.textContent = at ? names[at - 1] : all;
      tab.setAttribute("aria-pressed", String(tab.dataset.group === group));
    });
    grid.replaceChildren(...styles.filter(style => !group || style.group === group).map(style => {
      const tile = tileOf(style);
      tile.name.textContent = tile.node.title = styleName(style);
      return tile.node;
    }));
  }

  function draw() {
    for (const item of chips) item.draw();
    look.hidden = !film.style;
    if (film.style) {
      lookCover.src = film.style.cover;
      lookName.textContent = styleName(film.style);
      look.title = copy().style;
    }
    tiles.forEach(({style, node}) => node.setAttribute("aria-pressed", String(style === film.style)));
    shelf.hidden = !files.length;
    add.hidden = files.length >= film.model.images;
    send.classList.toggle("is-ready", Boolean(idea.value.trim()));
  }
  function localize() {
    if (view.hidden) return;
    const text = copy();
    heading.textContent = title();
    back.title = text.back;
    back.setAttribute("aria-label", text.back);
    idea.placeholder = text.placeholder;
    idea.setAttribute("aria-label", text.placeholder);
    add.title = text.addImages;
    add.setAttribute("aria-label", text.addImages);
    send.setAttribute("aria-label", text.message.make);
    for (const item of files) item.remove.setAttribute("aria-label", text.removeImage);
    wallTitle.textContent = text.pickStyle;
    loadStyles().catch(() => {}); // The packaged styles stay.
    drawWall();
    draw();
  }

  view.append(head, box, wallTitle, groups, wall);
  main.append(view);
  function open({prompt = "", focus = false} = {}) {
    if (view.hidden) {
      view.hidden = false;
      main.dataset.view = "anime-studio";
      if (!models.length) {
        loadModels().catch(() => {}); // The default model stays.
        useModel(film.model.name);
      }
    }
    if (prompt.trim() && !idea.value.trim()) idea.value = prompt.trim();
    localize();
    playAll();
    if (focus && hovers.matches) idea.focus({preventScroll: true});
  }
  function close() {
    optionPicker.close();
    view.hidden = true;
    delete main.dataset.view;
    playAll();
  }
  return {open, localize, stop() {view.hidden = true;playAll();}};
});
