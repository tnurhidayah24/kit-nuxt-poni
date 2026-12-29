import { watch, type Ref } from "vue";

// Teleported dialogs may be stacked, for example when discarding edits.
const stack: HTMLElement[] = [];
let previousOverflow = "";

export function useDialogFocus(panel: Ref<HTMLElement | null>) {
  watch(panel, (element, _, cleanup) => {
    if (!element) return;
    const opener = document.activeElement;
    if (!stack.length) {
      previousOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
    }
    stack.push(element);
    element.focus({ preventScroll: true });

    const contain = (event: FocusEvent) => {
      if (stack.at(-1) === element && !element.contains(event.target as Node)) {
        element.focus({ preventScroll: true });
      }
    };
    document.addEventListener("focusin", contain);
    cleanup(() => {
      document.removeEventListener("focusin", contain);
      const active = stack.at(-1) === element;
      stack.splice(stack.indexOf(element), 1);
      if (!stack.length) document.body.style.overflow = previousOverflow;
      if (!active) return;
      const parent = stack.at(-1);
      if (opener instanceof HTMLElement && opener.isConnected && (!parent || parent.contains(opener))) {
        opener.focus({ preventScroll: true });
      }
      if (parent && !parent.contains(document.activeElement)) parent.focus();
    });
  }, { flush: "post" });

  return function trapTab(event: KeyboardEvent) {
    const root = panel.value;
    if (!root || stack.at(-1) !== root || event.defaultPrevented) return;
    const items = Array.from(root.querySelectorAll<HTMLElement>(
      'a[href],button,input,select,textarea,[tabindex],[contenteditable="true"]',
    )).filter(item => item.tabIndex >= 0 && !item.matches(":disabled") &&
      !item.closest("[inert]") && item.getClientRects().length && getComputedStyle(item).visibility !== "hidden");
    const current = items.findIndex(item => item === document.activeElement);
    if (current < 0 || current === (event.shiftKey ? 0 : items.length - 1)) {
      event.preventDefault();
      (event.shiftKey ? items.at(-1) : items[0])?.focus();
    }
  };
}
