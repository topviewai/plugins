const ICONS = {
  download:
    "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4 M7 10l5 5 5-5 M12 15V3",
  more: "",
  continue:
    "M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z",
  reference:
    "M6 3h12a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3z M3 16l5-5 4 4 3-3 6 6",
  reuse:
    "M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8 M3 3v5h5",
};

let activeMenu = null;
let scrollParents = [];

function svgIcon(name) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("focusable", "false");
  if (name === "more") {
    for (const cx of [5, 12, 19]) {
      const dot = document.createElementNS(svg.namespaceURI, "circle");
      dot.setAttribute("cx", String(cx));
      dot.setAttribute("cy", "12");
      dot.setAttribute("r", "1.6");
      svg.append(dot);
    }
    return svg;
  }
  const drawn = ICONS[name];
  if (!drawn) return svg;
  for (const d of drawn.split(/(?=\sM)/)) {
    const path = document.createElementNS(svg.namespaceURI, "path");
    path.setAttribute("d", d.trim());
    svg.append(path);
  }
  return svg;
}

function iconButton(label, iconName, className) {
  const node = document.createElement("button");
  node.type = "button";
  node.className = className;
  node.setAttribute("aria-label", label);
  node.title = label;
  node.append(svgIcon(iconName));
  return node;
}

function overflowParents(el) {
  const list = [];
  for (let node = el?.parentElement; node; node = node.parentElement) {
    const style = getComputedStyle(node);
    if (/(auto|scroll)/.test(`${style.overflow} ${style.overflowX} ${style.overflowY}`)) {
      list.push(node);
    }
  }
  return list;
}

function clearKeyboardFocus(root) {
  root?.querySelectorAll(".is-keyboard-focus").forEach((node) => node.classList.remove("is-keyboard-focus"));
}

function detachScroll() {
  for (const node of scrollParents) node.removeEventListener("scroll", onViewportChange);
  window.removeEventListener("scroll", onViewportChange, true);
  window.removeEventListener("resize", onViewportChange);
  scrollParents = [];
}

function onViewportChange() {
  if (activeMenu) positionBoardCardActionMenu(activeMenu.menu, activeMenu.trigger);
}

function attachScroll(trigger) {
  detachScroll();
  scrollParents = overflowParents(trigger);
  for (const node of scrollParents) node.addEventListener("scroll", onViewportChange, { passive: true });
  window.addEventListener("scroll", onViewportChange, true);
  window.addEventListener("resize", onViewportChange);
}

export function closeBoardCardActionMenu({ restoreFocus = false } = {}) {
  const current = activeMenu;
  activeMenu = null;
  detachScroll();
  if (!current) return;
  const { menu, trigger } = current;
  trigger.setAttribute("aria-expanded", "false");
  clearKeyboardFocus(menu);
  if (menu.isConnected && menu.matches?.(":popover-open")) {
    try {
      menu.hidePopover();
    } catch {
      menu.hide?.();
    }
  }
  if (restoreFocus) trigger.focus();
}

export function positionBoardCardActionMenu(menu, trigger) {
  if (!menu || !trigger) return;
  const anchor = trigger.closest(".board-card-action-bar") || trigger;
  const rect = anchor.getBoundingClientRect();
  const width = menu.offsetWidth;
  const height = menu.offsetHeight;
  const viewW = document.documentElement.clientWidth;
  const viewH = document.documentElement.clientHeight;
  const gap = 6;
  const rtl = getComputedStyle(trigger).direction === "rtl";
  let left = rtl ? rect.left : rect.right - width;
  let top = rect.bottom + gap;
  if (left < 8) left = 8;
  if (left + width > viewW - 8) left = Math.max(8, viewW - 8 - width);
  if (top + height > viewH - 8 && rect.top - gap - height >= 8) {
    top = rect.top - gap - height;
  } else if (top + height > viewH - 8) {
    top = Math.max(8, viewH - 8 - height);
  }
  menu.style.left = `${Math.round(left)}px`;
  menu.style.top = `${Math.round(top)}px`;
}

export function createBoardCardActions({
  id = "asset",
  download = null,
  items = [],
  moreLabel = "More actions",
} = {}) {
  const menuItems = Array.isArray(items) ? items.filter(Boolean) : [];
  if (!download && !menuItems.length) return null;

  const actions = document.createElement("div");
  actions.className = "board-card-actions";
  actions.addEventListener("click", (event) => event.stopPropagation());
  actions.addEventListener("pointerdown", (event) => event.stopPropagation());

  const bar = document.createElement("div");
  bar.className = "board-card-action-bar";

  const makeDownload = () => {
    const button = iconButton(download.label, "download", "board-card-action-icon");
    if (download.disabled) button.disabled = true;
    button.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      if (button.disabled) return;
      download.run?.();
    });
    return button;
  };

  if (menuItems.length) {
    const more = iconButton(moreLabel, "more", "board-card-action-icon board-card-action-more");
    more.setAttribute("aria-haspopup", "menu");
    more.setAttribute("aria-expanded", "false");
    const menu = document.createElement("div");
    menu.className = "board-card-action-menu";
    menu.popover = "auto";
    menu.setAttribute("role", "menu");
    menu.id = `board-card-menu-${String(id).replace(/[^\w-]+/g, "-")}`;
    more.setAttribute("aria-controls", menu.id);

    for (const item of menuItems) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "board-card-action-menu-item";
      button.setAttribute("role", "menuitem");
      if (item.disabled) button.disabled = true;
      if (item.pending) button.setAttribute("aria-busy", "true");
      const label = document.createElement("span");
      label.className = "board-card-action-menu-label";
      label.textContent = item.label || "";
      button.append(svgIcon(item.icon || "continue"), label);
      button.addEventListener("click", (event) => {
        event.preventDefault();
        event.stopPropagation();
        if (button.disabled) return;
        closeBoardCardActionMenu({ restoreFocus: true });
        item.run?.();
      });
      menu.append(button);
    }

    const openMenu = ({ focusItem = false } = {}) => {
      if (activeMenu?.trigger === more && menu.matches?.(":popover-open")) {
        closeBoardCardActionMenu({ restoreFocus: true });
        return;
      }
      closeBoardCardActionMenu();
      menu.showPopover();
      more.setAttribute("aria-expanded", "true");
      activeMenu = { menu, trigger: more };
      positionBoardCardActionMenu(menu, more);
      attachScroll(more);
      // Pointer opens should not move focus onto the first item, or :focus-visible
      // can appear after a mouse click. Keyboard activation keeps a real focus ring.
      if (focusItem) {
        const first = menu.querySelector("[role='menuitem']:not([disabled])");
        first?.focus();
        first?.classList.add("is-keyboard-focus");
      }
    };

    more.addEventListener("keydown", (event) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      event.stopPropagation();
      openMenu({ focusItem: true });
    });
    more.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      openMenu({ focusItem: event.detail === 0 });
    });
    menu.addEventListener("toggle", (event) => {
      if (event.newState === "closed" && activeMenu?.menu === menu) {
        more.setAttribute("aria-expanded", "false");
        activeMenu = null;
        detachScroll();
      }
    });
    menu.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        closeBoardCardActionMenu({ restoreFocus: true });
        return;
      }
      if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
      event.preventDefault();
      const options = [...menu.querySelectorAll("[role='menuitem']:not([disabled])")];
      const index = options.indexOf(document.activeElement);
      const next =
        event.key === "ArrowDown"
          ? options[(index + 1) % options.length]
          : options[(index - 1 + options.length) % options.length];
      clearKeyboardFocus(menu);
      next?.focus();
      next?.classList.add("is-keyboard-focus");
    });

    bar.append(more);
    if (download) {
      const divider = document.createElement("span");
      divider.className = "board-card-action-divider";
      divider.setAttribute("aria-hidden", "true");
      bar.append(divider, makeDownload());
    }
    actions.append(bar, menu);
  } else {
    bar.append(makeDownload());
    actions.append(bar);
  }

  return actions;
}
