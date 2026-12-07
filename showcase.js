(() => {
  "use strict";

  const showcase = document.querySelector("[data-showcase]");
  const controls = showcase.querySelector("[data-showcase-controls]");
  const toggle = showcase.querySelector("[data-showcase-toggle]");
  const tabs = [...showcase.querySelectorAll("[role=tab]")];
  const panels = tabs.map(tab => document.getElementById(tab.getAttribute("aria-controls")));
  const videos = panels.map(panel => panel.querySelector("video"));
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let active = 0;
  let inView = false;
  let shouldPlay = !motion.matches;
  let shouldRotate = !motion.matches;

  function syncPlayback() {
    const paused = videos[active].paused;
    const label = paused ? "Play previews" : "Pause previews";
    for (const icon of toggle.querySelectorAll("[data-icon]")) {
      icon.toggleAttribute("hidden", icon.dataset.icon !== (paused ? "play" : "pause"));
    }
    toggle.setAttribute("aria-label", label);
    toggle.title = label;
  }

  function playActive() {
    const video = videos[active];
    if (inView && shouldPlay) video.play().catch(syncPlayback);
    else video.pause();
  }

  function select(index) {
    const previous = videos[active];
    if (active !== index) {
      previous.pause();
      previous.currentTime = 0;
    }
    active = index;
    for (const [position, tab] of tabs.entries()) {
      const selected = position === index;
      tab.setAttribute("aria-selected", selected);
      tab.tabIndex = selected ? 0 : -1;
      panels[position].hidden = !selected;
    }
    syncPlayback();
    playActive();
  }

  if (!("IntersectionObserver" in window)) return;

  for (const [index, tab] of tabs.entries()) {
    const panel = panels[index];
    const video = videos[index];
    panel.setAttribute("role", "tabpanel");
    panel.setAttribute("aria-labelledby", tab.id);
    video.controls = false;
    tab.addEventListener("click", () => select(index));
    for (const event of ["play", "pause"]) {
      video.addEventListener(event, () => {
        if (index === active) syncPlayback();
      });
    }

    video.addEventListener("ended", () => {
      if (active !== index) return;
      if (shouldRotate && shouldPlay && inView) select((active + 1) % tabs.length);
      else syncPlayback();
    });

    video.addEventListener("error", () => {
      video.controls = true;
    });
  }

  controls.addEventListener("focusin", () => { shouldRotate = false; });
  toggle.addEventListener("click", () => {
    shouldPlay = videos[active].paused;
    shouldRotate = shouldPlay && !motion.matches;
    playActive();
  });

  showcase.querySelector("[role=tablist]").addEventListener("keydown", event => {
    const offsets = { ArrowRight: 1, ArrowLeft: -1 };
    let index;
    if (Object.hasOwn(offsets, event.key)) index = (active + offsets[event.key] + tabs.length) % tabs.length;
    else if (event.key === "Home") index = 0;
    else if (event.key === "End") index = tabs.length - 1;
    else return;
    event.preventDefault();
    select(index);
    tabs[index].focus();
  });

  motion.addEventListener("change", event => {
    if (!event.matches) return;
    shouldPlay = false;
    shouldRotate = false;
    playActive();
  });

  controls.hidden = false;
  select(0);
  const observer = new IntersectionObserver(([entry]) => {
    inView = entry.intersectionRatio >= .25;
    playActive();
  }, { threshold: .25 });
  observer.observe(showcase.querySelector(".showcase-panels"));
})();
