(() => {
  "use strict";

  const carousel = document.querySelector(".gameplay-carousel");
  const previews = [...carousel.querySelectorAll("[data-preview]")];
  const film = carousel.querySelector("#gameplay-film");
  const listen = carousel.querySelector("[data-reel-listen]");
  const sources = [...film.querySelectorAll("source")];
  const navigation = carousel.querySelector(".preview-dots");
  const buttons = [...navigation.querySelectorAll("button")];
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let active = 0;
  let visible = false;
  let wantsSound = true;
  let sourceRevision = 0;

  async function playCurrent() {
    const revision = sourceRevision;
    film.muted = !wantsSound;
    try {
      await film.play();
    } catch (error) {
      if (revision !== sourceRevision || !visible || motion.matches || error.name !== "NotAllowedError" || film.muted) return;
      wantsSound = false;
      film.muted = true;
      await film.play().catch(() => {});
    }
    if (revision === sourceRevision) listen.hidden = film.paused || !visible || !film.muted;
  }

  function syncPlayback() {
    if (!visible || motion.matches) {
      film.pause();
      listen.hidden = true;
      return;
    }
    if (!film.ended) void playCurrent();
    else if (!navigation.querySelector(":focus-visible")) selectPreview((active + 1) % previews.length);
  }

  function selectPreview(index) {
    if (index !== active) {
      sourceRevision += 1;
      film.pause();
      listen.hidden = true;
      active = index;
      const preview = previews[active];
      carousel.dataset.scene = preview.dataset.preview;
      for (const [position, panel] of previews.entries()) {
        panel.hidden = position !== active;
        if (position === active) buttons[position].setAttribute("aria-current", "true");
        else buttons[position].removeAttribute("aria-current");
      }
      film.poster = `media/reel-${preview.dataset.reel}-poster.webp`;
      film.setAttribute("aria-label", preview.dataset.description);
      for (const source of sources) {
        const extension = source.type === "video/webm" ? "webm" : "mp4";
        source.src = `media/reel-${preview.dataset.reel}.${extension}`;
      }
      film.querySelector("a").href = `media/reel-${preview.dataset.reel}.mp4`;
      film.load();
    } else if (film.ended) {
      film.currentTime = 0;
    }
    syncPlayback();
  }

  function selectFromHash() {
    const name = location.hash.slice(1);
    const index = previews.findIndex(panel => panel.dataset.preview === name);
    if (index < 0) return;
    selectPreview(index);
    carousel.scrollIntoView({ behavior: "instant", block: "start" });
  }

  for (const [index, button] of buttons.entries()) {
    button.addEventListener("click", () => {
      wantsSound = true;
      selectPreview(index);
    });
  }

  listen.addEventListener("click", () => {
    wantsSound = true;
    void playCurrent();
  });
  film.addEventListener("ended", syncPlayback);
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
