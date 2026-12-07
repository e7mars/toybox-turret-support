(() => {
  "use strict";

  const slides = [...document.querySelectorAll(".chapter")];
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let wheelIdle;
  let wheelHandled = false;
  let wheelDistance = 0;
  let targetIndex;
  let moveStarted = 0;

  function currentSlide() {
    if (targetIndex !== undefined && performance.now() - moveStarted < 520) return targetIndex;
    return slides.reduce((closest, slide, index) =>
      Math.abs(slide.getBoundingClientRect().top) < Math.abs(slides[closest].getBoundingClientRect().top)
        ? index : closest, 0);
  }

  function move(direction) {
    const current = currentSlide();
    const next = Math.max(0, Math.min(slides.length - 1, current + direction));
    if (next === current) return;
    targetIndex = next;
    moveStarted = performance.now();
    slides[next].scrollIntoView({ behavior: motion.matches ? "instant" : "smooth", block: "start" });
  }

  function innerCanScroll(target, direction) {
    const area = target instanceof Element && target.closest("[data-slide-overflow]");
    if (!area) return false;
    return direction < 0 ? area.scrollTop > 1 : area.scrollTop + area.clientHeight < area.scrollHeight - 1;
  }

  window.addEventListener("wheel", event => {
    if (event.ctrlKey || !event.deltaY || Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
    const direction = Math.sign(event.deltaY);
    if (innerCanScroll(event.target, direction)) return;

    event.preventDefault();
    clearTimeout(wheelIdle);
    wheelIdle = setTimeout(() => {
      wheelHandled = false;
      wheelDistance = 0;
    }, 200);

    if (wheelHandled) return;
    const multiplier = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? window.innerHeight : 1;
    wheelDistance += event.deltaY * multiplier;
    if (Math.abs(wheelDistance) < 24) return;
    wheelHandled = true;
    move(Math.sign(wheelDistance));
  }, { passive: false });

  window.addEventListener("keydown", event => {
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.target instanceof Element && event.target.closest("button, a, input, textarea, select, video, [contenteditable]")) return;
    const keys = { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1 };
    if (!Object.hasOwn(keys, event.key)) return;
    const direction = keys[event.key];
    if (innerCanScroll(event.target, direction)) return;
    event.preventDefault();
    if (!event.repeat) move(direction);
  });
})();
