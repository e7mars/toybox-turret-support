(() => {
  "use strict";

  const video = document.querySelector("#opening-film");
  const stage = document.querySelector("#story");
  const toggle = document.querySelector("[data-story-toggle]");
  const chapters = document.querySelector("[data-story-chapters]");
  const scenes = Array.from(chapters.querySelectorAll("[data-story-time]"), button => ({
    button,
    start: Number(button.dataset.storyTime),
    name: button.dataset.storyScene,
  }));
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");

  function syncScene() {
    const current = scenes.reduce((active, scene) => video.currentTime >= scene.start ? scene : active, scenes[0]);
    if (stage.dataset.scene === current.name) return;
    stage.dataset.scene = current.name;
    for (const scene of scenes) {
      if (scene === current) scene.button.setAttribute("aria-current", "step");
      else scene.button.removeAttribute("aria-current");
    }
  }

  function syncPlayback() {
    toggle.textContent = video.ended ? "Replay the opening" : video.paused ? "Play the opening" : "Pause the opening";
  }

  function play() {
    video.play().catch(syncPlayback);
  }

  toggle.addEventListener("click", () => {
    if (video.paused) play();
    else video.pause();
  });

  for (const scene of scenes) {
    scene.button.addEventListener("click", () => {
      video.currentTime = scene.start;
      syncScene();
    });
  }

  for (const event of ["play", "pause", "ended"]) video.addEventListener(event, syncPlayback);
  video.addEventListener("timeupdate", syncScene);
  video.addEventListener("seeked", syncScene);
  video.addEventListener("error", () => {
    video.controls = true;
    toggle.hidden = true;
    chapters.hidden = true;
  });
  motion.addEventListener("change", event => {
    if (event.matches) video.pause();
  });

  video.controls = false;
  toggle.hidden = false;
  chapters.hidden = false;
  syncScene();
  if (!motion.matches) play();
})();
