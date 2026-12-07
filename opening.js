(() => {
  "use strict";

  const film = document.querySelector("#opening-film");
  const listen = document.querySelector("[data-intro-listen]");
  const playback = document.querySelector("[data-intro-play]");
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");

  function syncPlayback() {
    const label = film.paused ? "Play opening" : "Pause opening";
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

  async function start() {
    film.muted = false;
    try {
      await film.play();
      listen.hidden = true;
    } catch (error) {
      if (error.name !== "NotAllowedError" || motion.matches) return;
      film.muted = true;
      await film.play().then(() => { listen.hidden = false; }).catch(useNativeControls);
    }
  }

  playback.addEventListener("click", () => {
    if (film.paused) void start();
    else film.pause();
  });

  listen.addEventListener("click", () => {
    film.currentTime = 0;
    void start();
  });

  for (const event of ["play", "pause"]) film.addEventListener(event, syncPlayback);
  film.addEventListener("error", useNativeControls);
  film.addEventListener("ended", () => window.location.replace("gameplay.html"));
  motion.addEventListener("change", event => {
    if (event.matches) film.pause();
  });

  film.controls = false;
  playback.hidden = false;
  if (!motion.matches) void start();
})();
