let releaseToastDialog = () => {};

export function toast(message) {
  const node = document.getElementById("toast");
  const hasPopover = typeof node.showPopover === "function" && typeof node.hidePopover === "function";
  if (hasPopover) node.setAttribute("popover", "manual");
  else node.removeAttribute("popover");
  const hideLayer = () => {
    if (hasPopover && node.matches(":popover-open")) node.hidePopover();
  };
  const present = () => {
    releaseToastDialog();
    hideLayer();
    // A manual popover enters the native top layer without moving keyboard focus.
    // Keep the live region inside an open dialog so it is not made inert by showModal().
    const dialog = document.querySelector("dialog[open]");
    (dialog || document.body).append(node);
    node.toggleAttribute("data-dialog-fallback", Boolean(dialog) && !hasPopover);
    if (hasPopover) node.showPopover();
    if (dialog) {
      const onClose = () => {
        if (node.classList.contains("show")) present();
      };
      dialog.addEventListener("close", onClose, { once: true });
      releaseToastDialog = () => {
        dialog.removeEventListener("close", onClose);
        releaseToastDialog = () => {};
      };
    }
  };
  node.textContent = message;
  node.classList.add("show");
  present();
  clearTimeout(window.toastTimer);
  window.toastTimer = setTimeout(() => {
    releaseToastDialog();
    node.classList.remove("show");
    hideLayer();
    node.removeAttribute("data-dialog-fallback");
    document.body.append(node);
  }, 2600);
}
