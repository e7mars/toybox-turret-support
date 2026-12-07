(() => {
  "use strict";

  const carousel = document.querySelector(".gameplay-carousel");
  const previews = [...carousel.querySelectorAll("[data-preview]")];
  const videos = previews.map(preview => preview.querySelector("video"));
  const navigation = carousel.querySelector(".preview-dots");
  const buttons = [...navigation.querySelectorAll("button")];
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let active = 0;
  let visible = false;

  function playCurrent() {
    videos[(active + 1) % videos.length].preload = "auto";
    videos[active].play().catch(() => {});
  }

  function syncPlayback() {
    const video = videos[active];
    if (!visible || motion.matches) {
      video.pause();
      return;
    }
    if (!video.ended) playCurrent();
    else if (!navigation.querySelector(":focus-visible")) selectPreview((active + 1) % videos.length);
  }

  function selectPreview(index) {
    const previous = videos[active];
    if (index !== active) {
      previous.pause();
      if (previous.readyState > 0) previous.currentTime = 0;
    }
    active = index;
    carousel.dataset.scene = previews[index].dataset.preview;
    for (const [position, preview] of previews.entries()) {
      preview.hidden = position !== index;
      if (position === index) buttons[position].setAttribute("aria-current", "true");
      else buttons[position].removeAttribute("aria-current");
    }
    const video = videos[index];
    if (video.ended) video.currentTime = 0;
    if (visible && !motion.matches) playCurrent();
  }

  function selectFromHash() {
    const preview = location.hash.slice(1);
    const index = previews.findIndex(panel => panel.dataset.preview === preview);
    if (index < 0) return;
    selectPreview(index);
    carousel.scrollIntoView({ behavior: "instant", block: "start" });
  }

  for (const [index, video] of videos.entries()) {
    buttons[index].addEventListener("click", () => selectPreview(index));
    video.addEventListener("ended", () => {
      if (active === index) syncPlayback();
    });
  }

  navigation.addEventListener("focusout", () => requestAnimationFrame(syncPlayback));
  motion.addEventListener("change", syncPlayback);
  window.addEventListener("hashchange", selectFromHash);

  navigation.hidden = false;
  selectFromHash();

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.intersectionRatio >= .8;
      syncPlayback();
    }, { threshold: .8 });
    observer.observe(carousel);
  }
})();
