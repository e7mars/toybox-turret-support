(() => {
  "use strict";

  if (!("IntersectionObserver" in window)) return;
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const clip = entry.target.querySelector("video");
      if (entry.intersectionRatio >= .8 && !motion.matches) {
        if (clip.ended) clip.currentTime = 0;
        clip.play().catch(() => {});
      } else {
        clip.pause();
      }
    }
  }, { threshold: .8 });

  for (const chapter of document.querySelectorAll(".chapter-inner")) {
    observer.observe(chapter);
  }

  motion.addEventListener("change", event => {
    if (!event.matches) return;
    for (const clip of document.querySelectorAll("[data-chapter-media] video")) clip.pause();
  });
})();
