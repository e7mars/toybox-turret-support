(() => {
  "use strict";

  const video = document.querySelector("#opening-film");
  const controls = document.querySelector("[data-film-controls]");
  const toggle = document.querySelector("[data-story-toggle]");
  const sound = document.querySelector("[data-story-sound]");
  const progress = document.querySelector("[data-film-progress]");
  const status = document.querySelector("[data-story-status]");
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");

  function showControl(button, icon, label) {
    for (const graphic of button.querySelectorAll("[data-icon]")) {
      graphic.toggleAttribute("hidden", graphic.dataset.icon !== icon);
    }
    button.setAttribute("aria-label", label);
    button.title = label;
  }

  function useNativeControls() {
    controls.hidden = true;
    progress.hidden = true;
    video.controls = true;
  }

  function syncPlayback() {
    if (video.ended) {
      showControl(toggle, "replay", "Replay opening");
      status.textContent = "The opening has finished. See gameplay to continue.";
    } else if (video.paused) {
      showControl(toggle, "play", "Play opening");
    } else {
      showControl(toggle, "pause", "Pause opening");
      status.textContent = "";
    }
  }

  async function startOpening() {
    if (motion.matches) return;
    video.muted = false;
    try {
      await video.play();
    } catch {
      video.muted = true;
      if (!motion.matches) await video.play().catch(syncPlayback);
    }
  }

  toggle.addEventListener("click", () => {
    if (video.paused) video.play().catch(useNativeControls);
    else video.pause();
  });

  sound.addEventListener("click", () => {
    video.muted = !video.muted;
  });

  video.addEventListener("volumechange", () => {
    showControl(sound, video.muted ? "muted" : "sound", video.muted ? "Turn sound on" : "Mute sound");
  });

  for (const event of ["play", "pause", "ended"]) video.addEventListener(event, syncPlayback);
  video.addEventListener("timeupdate", () => {
    if (Number.isFinite(video.duration) && video.duration > 0) progress.value = video.currentTime / video.duration;
  });
  video.addEventListener("error", useNativeControls);

  motion.addEventListener("change", event => {
    if (event.matches) video.pause();
  });

  video.controls = false;
  controls.hidden = false;
  progress.hidden = false;
  void startOpening();
})();
