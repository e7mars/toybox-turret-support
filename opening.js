(() => {
  "use strict";

  const film = document.querySelector("#opening-film");
  const intro = document.querySelector(".intro");
  const rescue = document.querySelector("#rescue");
  const introPoster = document.querySelector("#intro-poster");
  const gameplayPoster = document.querySelector("#gameplay-poster");
  const openingLine = intro.querySelector("[data-opening-line]");
  const introListen = document.querySelector("[data-intro-listen]");
  const gameplaySound = rescue.querySelector("[data-gameplay-sound]");
  const playback = document.querySelector("[data-intro-play]");
  const navigation = rescue.querySelector(".preview-dots");
  const buttons = [...navigation.querySelectorAll("button")];
  const previews = [...rescue.querySelectorAll("[data-preview]")];
  const sources = [...film.querySelectorAll("source")];
  const fallback = film.querySelector("a");
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const openingLabel = film.getAttribute("aria-label");
  const openingPosterURL = film.getAttribute("poster");

  const openingLines = [
    [16, "Now you’re Mochi. Bring them home."],
    [12.3, "You jumped in after them."],
    [9.1, "The toybox swallowed them."],
    [5.7, "Then the toys came to life."],
    [2.3, "A witch cursed your toys."],
    [0, "It started in the playroom."],
  ];

  let visibleChapter = null;
  let loaded = "opening";
  let active = 0;
  let wantsSound = true;
  let openingPlays = !motion.matches;
  let openingTime = 0;
  let pendingPlay = null;

  function syncOpeningLine() {
    if (loaded !== "opening") return;
    const [, line] = openingLines.find(([start]) => start <= film.currentTime);
    if (openingLine.textContent !== line) openingLine.textContent = line;
  }

  function syncControls() {
    const isOpening = loaded === "opening";
    introPoster.hidden = isOpening;
    gameplayPoster.hidden = !isOpening;
    playback.hidden = !isOpening || film.controls;
    introListen.hidden = visibleChapter !== intro || !isOpening || wantsSound || film.controls;
    gameplaySound.hidden = isOpening || motion.matches;
    gameplaySound.toggleAttribute("data-muted", film.muted);
    gameplaySound.querySelector("span").textContent = film.muted ? "Unmute" : "Mute";
    gameplaySound.title = film.muted ? "Turn gameplay sound on" : "Mute gameplay";
    if (!isOpening) return;

    const label = film.ended ? "Replay opening" : film.paused ? "Play opening" : "Pause opening";
    for (const icon of playback.querySelectorAll("[data-icon]")) {
      icon.toggleAttribute("hidden", icon.dataset.icon !== (film.paused ? "play" : "pause"));
    }
    playback.setAttribute("aria-label", label);
    playback.title = label;
  }

  function loadFilm(preview) {
    const next = preview?.dataset.reel ?? "opening";
    if (next === loaded) return;

    if (loaded === "opening") openingTime = film.ended ? 0 : film.currentTime;
    pendingPlay = null;
    film.pause();
    loaded = next;

    const media = preview ? `media/world-${next}` : "media/rescue-opening";
    const revision = preview ? "?v=512b" : "";
    // Reuse the same media element so the browser can retain its autoplay permission.
    const poster = preview ? gameplayPoster : introPoster;
    poster.before(film);
    film.controls = false;
    film.poster = preview ? gameplayPoster.src : openingPosterURL;
    film.setAttribute("aria-label", preview?.dataset.description ?? openingLabel);
    if (preview) film.removeAttribute("aria-describedby");
    else film.setAttribute("aria-describedby", "opening-description");
    for (const source of sources) {
      source.src = `${media}.${source.type === "video/webm" ? "webm" : "mp4"}${revision}`;
    }
    fallback.href = `${media}.mp4${revision}`;
    fallback.textContent = preview ? "Download the gameplay preview" : "Download the opening film";
    film.load();
    if (!preview && openingTime > 0) film.currentTime = openingTime;
    syncOpeningLine();
    syncControls();
  }

  function mayPlay() {
    return visibleChapter === intro ? openingPlays :
      visibleChapter === rescue && !motion.matches;
  }

  async function playFilm() {
    if (!mayPlay() || pendingPlay) return;
    const request = {};
    pendingPlay = request;
    film.muted = !wantsSound;
    try {
      await film.play();
    } catch (error) {
      if (pendingPlay === request && mayPlay() && error.name === "NotAllowedError" && !film.muted) {
        wantsSound = false;
        film.muted = true;
        await film.play().catch(() => {});
      }
    } finally {
      if (pendingPlay === request) {
        pendingPlay = null;
        syncControls();
      }
    }
  }

  function selectPreview(index) {
    active = index;
    const preview = previews[active];
    rescue.dataset.scene = preview.dataset.preview;
    gameplayPoster.src = `media/world-${preview.dataset.reel}-poster.webp?v=512b`;
    gameplayPoster.alt = preview.dataset.description;
    for (const [position, panel] of previews.entries()) {
      panel.hidden = position !== active;
      if (position === active) buttons[position].setAttribute("aria-current", "true");
      else buttons[position].removeAttribute("aria-current");
    }
    if (visibleChapter === rescue && !motion.matches) {
      loadFilm(preview);
      if (film.ended) film.currentTime = 0;
      void playFilm();
    }
  }

  function advancePreview() {
    if (visibleChapter === rescue && !motion.matches && film.ended &&
        !navigation.querySelector(":focus-visible")) {
      selectPreview((active + 1) % previews.length);
    }
  }

  function onscreen(chapter) {
    const bounds = chapter.getBoundingClientRect();
    return Math.min(bounds.bottom, window.innerHeight) - Math.max(bounds.top, 0) >= bounds.height * .55;
  }

  function syncChapter() {
    visibleChapter = onscreen(intro) ? intro : onscreen(rescue) ? rescue : null;
    if (visibleChapter === intro) loadFilm();
    if (visibleChapter === rescue && !motion.matches) loadFilm(previews[active]);
    if (visibleChapter === rescue && motion.matches) loadFilm();
    if (!mayPlay()) film.pause();
    else if (film.ended) advancePreview();
    else if (film.paused) void playFilm();
    syncControls();
  }

  gameplaySound.addEventListener("click", () => {
    if (loaded === "opening") return;
    wantsSound = film.muted;
    pendingPlay = null;
    film.muted = !wantsSound;
    syncControls();
    void playFilm();
  });

  playback.addEventListener("click", () => {
    if (loaded !== "opening") return;
    openingPlays = film.paused;
    if (openingPlays) void playFilm();
    else film.pause();
  });

  introListen.addEventListener("click", event => {
    pendingPlay = null;
    wantsSound = true;
    openingPlays = true;
    film.currentTime = 0;
    syncOpeningLine();
    if (event.detail === 0) playback.focus({ preventScroll: true });
    void playFilm();
  });

  for (const [index, button] of buttons.entries()) {
    button.addEventListener("click", () => selectPreview(index));
  }

  film.addEventListener("timeupdate", syncOpeningLine);
  film.addEventListener("seeking", syncOpeningLine);
  for (const event of ["playing", "pause", "volumechange"]) film.addEventListener(event, syncControls);
  film.addEventListener("error", () => {
    if (loaded === "opening") {
      film.controls = true;
      syncControls();
    }
  });
  film.addEventListener("ended", () => {
    if (loaded !== "opening") {
      advancePreview();
      return;
    }
    openingPlays = false;
    syncControls();
    if (!motion.matches && document.visibilityState === "visible" && Math.abs(intro.getBoundingClientRect().top) <= 12) {
      rescue.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  });

  function selectFromHash() {
    const index = previews.findIndex(panel => panel.dataset.preview === location.hash.slice(1));
    if (index < 0) return;
    selectPreview(index);
    rescue.scrollIntoView({ behavior: "instant", block: "start" });
  }

  navigation.addEventListener("focusout", () => requestAnimationFrame(advancePreview));
  motion.addEventListener("change", event => {
    if (event.matches) openingPlays = false;
    syncChapter();
  });
  window.addEventListener("hashchange", selectFromHash);

  film.controls = false;
  navigation.hidden = false;
  selectFromHash();
  syncChapter();
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(syncChapter, { threshold: .55 });
    observer.observe(intro);
    observer.observe(rescue);
  } else {
    window.addEventListener("scroll", syncChapter, { passive: true });
  }
})();
