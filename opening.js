(() => {
  "use strict";

  const film = document.querySelector("#opening-film");
  const listen = document.querySelector("[data-intro-listen]");
  const playback = document.querySelector("[data-intro-play]");
  const intro = document.querySelector(".intro");
  const rescue = document.querySelector("#rescue");
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let started = false;
  let wantsPlayback = !motion.matches;

  function syncPlayback() {
    const label = film.ended ? "Replay opening" : film.paused ? "Play opening" : "Pause opening";
    for (const icon of playback.querySelectorAll("[data-icon]")) {
      icon.toggleAttribute("hidden", icon.dataset.icon !== (film.paused ? "play" : "pause"));
    }
    playback.setAttribute("aria-label", label);
    playback.title = label;
  }

  function useNativeControls() {
    film.controls = true;
    listen.hidden = true;
    playback.hidden = true;
  }

  function visible() {
    const bounds = intro.getBoundingClientRect();
    return Math.min(bounds.bottom, window.innerHeight) - Math.max(bounds.top, 0) >= bounds.height * .55;
  }

  async function start(withSound = !started) {
    started = true;
    if (withSound) film.muted = false;
    try {
      await film.play();
      listen.hidden = !film.muted;
    } catch (error) {
      if (error.name !== "NotAllowedError" || !wantsPlayback || !visible()) return;
      film.muted = true;
      await film.play().then(() => { listen.hidden = false; }).catch(useNativeControls);
    }
  }

  playback.addEventListener("click", () => {
    wantsPlayback = film.paused;
    if (wantsPlayback) void start();
    else film.pause();
  });

  listen.addEventListener("click", () => {
    wantsPlayback = true;
    film.currentTime = 0;
    void start(true);
  });

  for (const event of ["playing", "pause", "ended"]) film.addEventListener(event, syncPlayback);
  film.addEventListener("error", useNativeControls);
  film.addEventListener("ended", () => {
    listen.hidden = true;
    if (!motion.matches && document.visibilityState === "visible" && Math.abs(intro.getBoundingClientRect().top) <= 12) {
      rescue.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  });

  motion.addEventListener("change", event => {
    if (!event.matches) return;
    wantsPlayback = false;
    film.pause();
  });

  film.controls = false;
  playback.hidden = false;
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(() => {
      if (!visible()) film.pause();
      else if (wantsPlayback && film.paused && !film.ended) void start();
    }, { threshold: .55 });
    observer.observe(intro);
  } else if (wantsPlayback && visible()) {
    void start();
  }
})();
