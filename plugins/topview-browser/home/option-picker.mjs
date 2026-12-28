// Copied from the MCP gateway (3616f709) by scripts/sync-anime-studio.mjs. Change it there.
export default (() => {
  const SVG = "http://www.w3.org/2000/svg";
  const GAP = 6, EDGE = 12;
  // A list may shrink to this height to stay inside the card; below it the card makes room.
  const LEAST = 232;
  let shown = null;

  function part(tag, className, text) {
    const node = document.createElement(tag);
    node.className = className;
    if (text != null) node.textContent = text;
    if (tag === "button") node.type = "button";
    return node;
  }
  function check() {
    const svg = document.createElementNS(SVG, "svg"), path = document.createElementNS(SVG, "path");
    for (const [name, value] of [["viewBox", "0 0 24 24"], ["aria-hidden", "true"], ["class", "tv-menu-check"]]) svg.setAttribute(name, value);
    for (const [name, value] of [["d", "m5 12.5 4.5 4.5L19 7.5"], ["fill", "none"], ["stroke", "currentColor"], ["stroke-width", "2"],
      ["stroke-linecap", "round"], ["stroke-linejoin", "round"]]) path.setAttribute(name, value);
    svg.append(path);
    return svg;
  }
  function close(refocus) {
    if (!shown) return;
    const {anchor, panel, stop, done} = shown;
    shown = null;
    stop();
    panel.remove();
    document.body.style.minHeight = "";
    anchor.setAttribute("aria-expanded", "false");
    done?.();
    if (refocus === true) anchor.focus({preventScroll: true});
  }

  // Over the card when it fits there, below the button when it does not. The frame of a card ends at the card, so the page
  // then grows for as long as the menu is open. settled: the host has had time to follow; what is still cut off gets shorter.
  function place(settled) {
    const {anchor, panel} = shown, view = document.documentElement;
    panel.style.maxHeight = "";
    const at = anchor.getBoundingClientRect(), width = panel.offsetWidth, height = panel.offsetHeight;
    const above = at.top - GAP - EDGE, below = view.clientHeight - at.bottom - GAP - EDGE;
    let up = above >= Math.min(height, LEAST);
    if (settled === true && !up && below < height) up = above > below;
    if (up) panel.style.maxHeight = above + "px";
    else if (settled === true) panel.style.maxHeight = Math.max(below, 120) + "px";
    else if (below < height) document.body.style.minHeight = Math.ceil(at.bottom + scrollY + GAP + height + EDGE) + "px";
    const top = up ? at.top - GAP - panel.offsetHeight : at.bottom + GAP;
    panel.style.left = Math.round(Math.max(EDGE, Math.min(at.left, view.clientWidth - width - EDGE)) + scrollX) + "px";
    panel.style.top = Math.round(top + scrollY) + "px";
    panel.dataset.up = String(up);
  }

  function choices(panel, {value, options, pick, typing}) {
    const current = String(value), items = [];
    // Each heading once, where its first option stands, even when the options of a group come apart.
    const groups = [...new Set(options.map(option => option.group))];
    let group;
    for (const option of groups.flatMap(name => options.filter(option => option.group === name))) {
      if (option.group && option.group !== group) {
        group = option.group;
        panel.append(part("div", "tv-menu-group", group));
      }
      const item = part("button", "tv-menu-item");
      item.value = String(option.value);
      item.tabIndex = -1;
      item.setAttribute("role", "option");
      item.setAttribute("aria-selected", String(item.value === current));
      const mark = option.mark?.();
      if (mark) item.append(mark);
      item.append(part("span", "tv-menu-text", option.text));
      if (option.note != null) item.append(part("span", "tv-menu-note", option.note));
      if (!typing) item.append(check());
      item.onclick = () => {
        close(!typing);
        if (item.value !== current) pick(item.value);
      };
      items.push(item);
      panel.append(item);
    }
    let typed = "", typedAt = 0;
    const focus = item => {
      if (!typing) return item.focus();
      for (const other of items) other.setAttribute("data-active", String(other === item));
      item.scrollIntoView?.({block: "nearest"});
    };
    panel.onkeydown = event => {
      const at = typing ? items.findIndex(item => item.getAttribute("data-active") === "true") : items.indexOf(document.activeElement);
      if (typing && (event.key === "Enter" || event.key === "Tab")) {event.preventDefault();items[at]?.onclick();return;}
      const step = {ArrowDown: 1, ArrowUp: -1}[event.key];
      let next = step ? items[at + step] : typing ? null : event.key === "Home" ? items[0] : event.key === "End" ? items.at(-1) : null;
      if (!next && !typing && event.key.length === 1 && event.key !== " " && !event.metaKey && !event.ctrlKey) {
        typed = (event.timeStamp - typedAt < 700 ? typed : "") + event.key.toLowerCase();
        typedAt = event.timeStamp;
        next = items.find(item => item.textContent.toLowerCase().startsWith(typed));
      }
      if (next) focus(next);
      if (next || step) event.preventDefault();
    };
    if (typing) focus(items[0]);
    return items.find(item => item.value === current) || items[0];
  }

  // The slider of the Canvas: it walks over the lengths on offer, which need not be evenly spaced.
  function lengths(panel, {label, value, options, pick, words = {}}) {
    const auto = options.find(option => Number(option.value) < 0);
    const steps = options.filter(option => option !== auto).sort((a, b) => a.value - b.value);
    const indexOf = asked => steps.findIndex(option => String(option.value) === String(asked));
    let index = indexOf(value), automatic = Boolean(auto) && String(auto.value) === String(value);
    // Leaving "auto" starts at about five seconds, the usual length of a clip.
    if (index < 0) index = steps.reduce((best, option, at) => Math.abs(option.value - 5) < Math.abs(steps[best].value - 5) ? at : best, 0);
    const head = part("div", "tv-length-head"), shownValue = part("span", "tv-length-value");
    const input = part("input", "tv-length-input"), body = part("div", "tv-length-body"), ticks = part("div", "tv-length-ticks");
    input.type = "range";input.min = "0";input.max = String(steps.length - 1);input.step = "1";
    input.setAttribute("aria-label", label);
    const marks = steps.map((option, at) => {
      const tick = part("i", "tv-length-tick");
      tick.style.left = (steps.length > 1 ? at / (steps.length - 1) * 100 : 0) + "%";
      return tick;
    });
    ticks.append(...marks);
    const ends = part("div", "tv-length-ends");
    ends.append(part("span", "", steps[0].text), part("span", "", steps.at(-1).text));
    const modes = [];
    function draw() {
      const option = steps[index];
      input.value = String(index);
      input.setAttribute("aria-valuetext", option.text);
      input.style.setProperty?.("--done", (steps.length > 1 ? index / (steps.length - 1) * 100 : 100) + "%");
      marks.forEach((tick, at) => {tick.dataset.on = String(at === index);});
      shownValue.textContent = option.text;
      shownValue.hidden = automatic;
      body.dataset.auto = String(automatic);
      input.disabled = automatic;
      for (const [button, on] of modes) button.setAttribute("aria-pressed", String(on === automatic));
    }
    input.oninput = () => {
      index = Number(input.value);
      draw();
      pick(String(steps[index].value));
    };
    if (auto) {
      const bar = part("div", "tv-length-modes");
      for (const [text, on] of [[words.custom, false], [auto.text, true]]) {
        const button = part("button", "", text);
        button.onclick = () => {
          if (automatic === on) return;
          automatic = on;
          draw();
          pick(String(on ? auto.value : steps[index].value));
        };
        modes.push([button, on]);
        bar.append(button);
      }
      head.append(bar);
    } else head.append(part("span", "tv-length-label", label));
    head.append(shownValue);
    body.append(input, ticks, ends);
    if (auto) body.append(part("p", "tv-length-hint", words.hint));
    panel.append(head, body);
    draw();
    return automatic ? modes[1][0] : input;
  }

  function open(anchor, menu) {
    const again = shown?.anchor === anchor;
    close();
    if (again && !menu.typing) return;
    const panel = part("div", "tv-menu"), slider = menu.look === "slider";
    panel.dataset.look = menu.look;
    panel.setAttribute("role", slider ? "group" : "listbox");
    panel.setAttribute("aria-label", menu.label);
    const start = menu.build ? menu.build(panel) : slider ? lengths(panel, menu) : choices(panel, menu);
    const outside = event => {if (!panel.contains(event.target) && !anchor.contains(event.target)) close();};
    const keys = event => {
      if (event.key === "Escape" || event.key === "Enter" && event.target.type === "range") {event.preventDefault();event.stopPropagation();close(true);}
      else if (event.key === "Tab" && !slider && !menu.typing) close(true);
    };
    const follow = () => place();
    const settle = setTimeout(() => {if (shown?.panel === panel) place(true);}, 700);
    document.addEventListener("pointerdown", outside, true);
    document.addEventListener("keydown", keys, true);
    addEventListener("resize", follow);
    // A press on the chat around the card.
    addEventListener("blur", close);
    shown = {anchor, panel, done: menu.done, stop() {
      clearTimeout(settle);
      document.removeEventListener("pointerdown", outside, true);
      document.removeEventListener("keydown", keys, true);
      removeEventListener("resize", follow);
      removeEventListener("blur", close);
    }};
    anchor.setAttribute("aria-expanded", "true");
    document.body.append(panel);
    place();
    // The chosen one is in sight, whatever its place in the list.
    if (menu.typing) panel.addEventListener("pointerdown", event => event.preventDefault());
    else {
      if (!slider) panel.scrollTop = start.offsetTop - (panel.clientHeight - start.offsetHeight) / 2;
      start.focus({preventScroll: true});
    }
  }
  // A key pressed in the text that the open list belongs to; true when the list took it.
  function key(event) {
    if (!shown || !["ArrowDown", "ArrowUp", "Enter", "Tab"].includes(event.key)) return false;
    shown.panel.onkeydown(event);
    return true;
  }
  return {open, close, key, get anchor() {return shown?.anchor || null;}};
})();
