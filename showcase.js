(() => {
  "use strict";

  if (!("IntersectionObserver" in window)) return;
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");

  for (const frame of document.querySelectorAll("[data-chapter-media]")) {
    const video = frame.querySelector("video");
    const toggle = frame.querySelector("[data-chapter-toggle]");
    let inView = false;
    let wantsPlayback = !motion.matches;

    function syncControl() {
      const label = video.paused ? "Play preview" : "Pause preview";
      for (const icon of toggle.querySelectorAll("[data-icon]")) {
        icon.toggleAttribute("hidden", icon.dataset.icon !== (video.paused ? "play" : "pause"));
      }
      toggle.setAttribute("aria-label", label);
      toggle.title = label;
    }

    function play() {
      video.play().catch(syncControl);
    }

    toggle.addEventListener("click", () => {
      wantsPlayback = video.paused;
      if (wantsPlayback) play();
      else video.pause();
    });
    for (const event of ["playing", "pause", "ended"]) video.addEventListener(event, syncControl);
    video.addEventListener("error", () => {
      toggle.hidden = true;
      video.controls = true;
    });

    motion.addEventListener("change", event => {
      if (!event.matches) return;
      wantsPlayback = false;
      video.pause();
    });

    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.intersectionRatio >= .45;
      if (inView && wantsPlayback) play();
      else video.pause();
    }, { threshold: .45 });
    video.controls = false;
    toggle.hidden = false;
    observer.observe(frame);
  }
})();
