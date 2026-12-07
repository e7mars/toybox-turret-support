(() => {
  "use strict";

  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const opening = document.querySelector("#opening-film");
  const sound = document.querySelector("[data-story-sound]");
  const progress = document.querySelector("[data-film-progress]");
  let openingStarted = false;

  function showControl(button, icon, label) {
    for (const graphic of button.querySelectorAll("[data-icon]")) {
      graphic.toggleAttribute("hidden", graphic.dataset.icon !== icon);
    }
    button.setAttribute("aria-label", label);
    button.title = label;
  }

  function setupFilm(video, controls, toggle, name, enter) {
    let inView = false;
    let wantsPlayback = !motion.matches;

    function syncControl() {
      const icon = video.ended ? "replay" : video.paused ? "play" : "pause";
      const label = video.ended ? "Replay" : video.paused ? "Play" : "Pause";
      showControl(toggle, icon, `${label} ${name}`);
    }

    function useNativeControls() {
      controls.hidden = true;
      if (video === opening) progress.hidden = true;
      video.controls = true;
    }

    toggle.addEventListener("click", () => {
      wantsPlayback = video.paused;
      if (wantsPlayback) enter(() => wantsPlayback, useNativeControls);
      else video.pause();
    });

    for (const event of ["play", "pause", "ended"]) video.addEventListener(event, syncControl);
    video.addEventListener("error", useNativeControls);
    motion.addEventListener("change", event => {
      if (!event.matches) return;
      wantsPlayback = false;
      video.pause();
    });

    const shouldPlay = () => inView && wantsPlayback && !video.ended;
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.intersectionRatio >= .35;
      if (!inView) video.pause();
      else if (shouldPlay()) enter(shouldPlay);
    }, { threshold: .35 });

    video.controls = false;
    controls.hidden = false;
    observer.observe(video);
  }

  async function startOpening(shouldPlay, onError = () => {}) {
    if (openingStarted) {
      await opening.play().catch(onError);
      return;
    }
    openingStarted = true;
    opening.muted = false;
    try {
      await opening.play();
    } catch {
      opening.muted = true;
      if (shouldPlay()) await opening.play().catch(onError);
    }
  }

  if (!("IntersectionObserver" in window)) return;

  sound.addEventListener("click", () => {
    openingStarted = true;
    opening.muted = !opening.muted;
  });

  opening.addEventListener("play", () => {
    openingStarted = true;
  });

  opening.addEventListener("volumechange", () => {
    showControl(sound, opening.muted ? "muted" : "sound", opening.muted ? "Turn sound on" : "Mute sound");
  });

  opening.addEventListener("timeupdate", () => {
    if (Number.isFinite(opening.duration) && opening.duration > 0) progress.value = opening.currentTime / opening.duration;
  });
  progress.hidden = false;

  setupFilm(opening, document.querySelector("[data-film-controls]"), document.querySelector("[data-story-toggle]"),
    "opening", startOpening);

  const gameplay = document.querySelector("#gameplay-film");
  setupFilm(gameplay, document.querySelector("[data-gameplay-controls]"), document.querySelector("[data-gameplay-toggle]"),
    "gameplay", (_shouldPlay, onError = () => {}) => gameplay.play().catch(onError));
})();
