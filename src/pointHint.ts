import { autoUpdate, computePosition, flip, offset, shift } from "@floating-ui/dom";

// 同页所有数据点复用一个浮层，快速切换时丢弃上一点的异步定位结果。
export function bindPoints(points: NodeListOf<Element>, select: (point: Element) => void) {
  const hint = document.createElement("div");
  hint.className = "point-hint";
  hint.hidden = true;
  hint.setAttribute("aria-hidden", "true");
  document.body.append(hint);
  let active: Element | undefined;
  let stop: (() => void) | undefined;
  function hide() {
    stop?.();
    active?.removeAttribute("data-hover");
    active = undefined;
    hint.hidden = true;
  }
  for (const point of points) {
    function show() {
      if (active === point) return;
      hide();
      active = point;
      select(point);
      point.setAttribute("data-hover", "");
      hint.textContent = point.getAttribute("data-point");
      hint.style.visibility = "hidden";
      hint.hidden = false;
      stop = autoUpdate(point, hint, async () => {
        const { x, y } = await computePosition(point, hint, {
          strategy: "fixed", placement: "top",
          middleware: [offset(10), flip(), shift({ padding: 10 })],
        });
        if (active === point) Object.assign(hint.style, { left: x + "px", top: y + "px", visibility: "visible" });
      });
    }
    for (const event of ["pointerenter", "focus", "click"]) point.addEventListener(event, show);
    point.addEventListener("pointerleave", event => {
      if ((event as PointerEvent).pointerType !== "touch" && active === point) hide();
    });
    point.addEventListener("blur", () => { if (active === point) hide(); });
  }
  document.addEventListener("pointerdown", event => { if (event.target !== active) hide(); });
  document.addEventListener("keydown", event => { if (event.key === "Escape") hide(); });
}
