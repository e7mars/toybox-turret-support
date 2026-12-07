(() => {
  "use strict";

  const video = document.querySelector("#opening-film");
  const toggle = document.querySelector("[data-story-toggle]");
  const next = document.querySelector("[data-gameplay-next]");
  const status = document.querySelector("[data-story-status]");
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let started = false;

  function play(showControlsOnFailure = false) {
    video.play().catch(() => {
      video.controls = started || showControlsOnFailure;
    });
  }

  video.addEventListener("play", () => {
    started = true;
    video.controls = true;
    toggle.textContent = "Pause opening";
    status.textContent = "";
  });

  video.addEventListener("pause", () => {
    toggle.textContent = video.ended ? "Replay opening" : "Resume opening";
  });

  video.addEventListener("ended", () => {
    toggle.textContent = "Replay opening";
    toggle.classList.remove("button-primary");
    next.classList.add("button", "button-primary");
    status.textContent = "The opening has finished. Continue to gameplay.";
  });

  video.addEventListener("error", () => {
    toggle.hidden = true;
    video.controls = true;
  });

  toggle.addEventListener("click", () => {
    if (video.paused) play(true);
    else video.pause();
  });

  motion.addEventListener("change", event => {
    if (event.matches) video.pause();
  });

  video.controls = false;
  toggle.hidden = false;
  if (!motion.matches) play();
})();
