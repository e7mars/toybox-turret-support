(() => {
  "use strict";

  const rescue = document.querySelector("#rescue");
  const previews = [...rescue.querySelectorAll("[data-reel]")];
  const navigation = rescue.querySelector(".preview-dots");
  const dots = [...navigation.querySelectorAll("button")];
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const template = document.querySelector("#film-controls");
  const positions = new Map();
  const openingLine = document.querySelector("[data-opening-line]");
  const lines = [
    [16, "I’ll bring them all home."],
    [12.3, "Of course I went after them."],
    [2.3, "Then a witch cursed them and took them away."],
    [0, "I knew every toy in my room."],
  ];
  const lengths = [7.75, 8.15, 9.6, 9.4];
  let active = 0;
  let pendingSeek = null;
  let muted = false;
  const players = [];

  function stamp(seconds) {
    return Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0");
  }

  for (const frame of document.querySelectorAll("[data-player]")) {
    const video = frame.querySelector("video");
    const chapter = frame.closest(".chapter");
    const isIntro = video.id === "opening-film";
    frame.append(template.content.cloneNode(true));
    const toggle = frame.querySelector(".film-toggle");
    const glyph = toggle.querySelector("span");
    const sound = frame.querySelector(".film-sound");
    const time = frame.querySelector(".film-time");
    const progress = frame.querySelector("progress");
    const player = { video, frame, play, draw };
    players.push(player);
    video.controls = false;
    toggle.setAttribute("aria-controls", video.id);
    sound.setAttribute("aria-controls", video.id);

    function draw() {
      const duration = Number.isFinite(video.duration) ? video.duration : Number(frame.dataset.duration);
      const at = video.currentTime || 0;
      const playing = !video.paused && !video.ended;
      const action = playing ? "Pause" : video.ended ? "Replay" : at > 0 ? "Resume" : "Play";
      const label = isIntro ? "trailer" : previews[active].querySelector("h2").textContent;
      toggle.setAttribute("aria-label", action + " " + label);
      frame.toggleAttribute("data-playing", playing);
      glyph.textContent = playing ? "Ⅱ" : "▶";
      time.textContent = stamp(video.ended ? Math.ceil(duration) : Math.floor(at)) + " / " + stamp(Math.ceil(duration));
      progress.max = duration || 1;
      progress.value = at;
      sound.setAttribute("aria-label", video.muted ? "Unmute" : "Mute");
      sound.title = video.muted ? "Unmute" : "Mute";
      sound.toggleAttribute("data-muted", video.muted);
      if (isIntro) openingLine.textContent = lines.find(([start]) => start <= at)[1];
    }

    function play() {
      for (const other of players) if (other.video !== video) other.video.pause();
      video.muted = muted;
      if (video.ended) video.currentTime = 0;
      // Called directly from the gesture, or when continuing an already playing reel.
      video.play().catch(draw);
    }

    function togglePlayback() {
      if (video.paused || video.ended) play();
      else video.pause();
    }
    toggle.addEventListener("click", togglePlayback);
    video.addEventListener("click", togglePlayback);
    sound.addEventListener("click", () => {
      muted = !video.muted;
      for (const other of players) {
        other.video.muted = muted;
        other.draw();
      }
    });
    for (const event of ["play", "pause", "timeupdate", "durationchange", "volumechange", "seeked", "emptied"]) {
      video.addEventListener(event, draw);
    }
    video.addEventListener("loadedmetadata", () => {
      if (!isIntro && pendingSeek !== null) {
        video.currentTime = Math.min(pendingSeek, video.duration);
        pendingSeek = null;
      }
      draw();
    });
    video.addEventListener("ended", () => {
      draw();
      if (document.hidden || motion.matches || !inView(chapter)) return;
      if (isIntro) rescue.scrollIntoView({ behavior: "smooth", block: "start" });
      else select((active + 1) % previews.length, true, true);
    });
    draw();
  }

  const reel = players.find(p => p.video.id === "gameplay-film");
  function select(index, keepPlaying = !reel.video.paused, fromEnd = false) {
    if (index === active) return;
    const { video, frame } = reel;
    positions.set(active, fromEnd || video.ended ? 0 : pendingSeek ?? video.currentTime);
    video.pause();
    active = index;
    pendingSeek = fromEnd ? 0 : positions.get(index) || 0;
    const preview = previews[index];
    const base = "media/world-" + preview.dataset.reel;
    frame.dataset.duration = lengths[index];
    video.poster = base + "-poster.webp?v=512b";
    video.setAttribute("aria-label", preview.dataset.description);
    for (const source of video.querySelectorAll("source")) {
      source.src = base + (source.type === "video/webm" ? ".webm" : ".mp4") + "?v=512b";
    }
    video.querySelector("a").href = base + ".mp4?v=512b";
    rescue.dataset.scene = preview.dataset.preview;
    previews.forEach((panel, i) => {
      panel.hidden = i !== index;
      if (i === index) dots[i].setAttribute("aria-current", "true");
      else dots[i].removeAttribute("aria-current");
    });
    video.load();
    reel.draw();
    if (keepPlaying && !document.hidden && inView(rescue)) reel.play();
  }

  function inView(chapter) {
    const { top, bottom, height } = chapter.getBoundingClientRect();
    return Math.min(innerHeight, bottom) - Math.max(0, top) >= height * .5;
  }
  function pauseOffscreen() {
    for (const { video, frame } of players) {
      if (document.hidden || !inView(frame.closest(".chapter"))) video.pause();
    }
  }
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(pauseOffscreen, { threshold: [0, .5, 1] });
    players.forEach(({ frame }) => observer.observe(frame.closest(".chapter")));
  } else window.addEventListener("scroll", pauseOffscreen, { passive: true });
  document.addEventListener("visibilitychange", pauseOffscreen);
  window.addEventListener("pagehide", () => players.forEach(({ video }) => video.pause()));
  dots.forEach((dot, i) => dot.addEventListener("click", () => select(i)));
  navigation.hidden = false;
  function followHash() {
    const index = previews.findIndex(p => location.hash.slice(1) === p.dataset.preview);
    if (index < 0) return;
    select(index, false);
    rescue.scrollIntoView({ behavior: "instant", block: "start" });
  }
  window.addEventListener("hashchange", followHash);
  followHash();
})();
