(() => {
  "use strict";

  const intro = document.querySelector(".intro");
  const rescue = document.querySelector("#rescue");
  const film = document.querySelector("#opening-film");
  const reelFallback = document.querySelector("#gameplay-film");
  const frames = [film.parentElement, reelFallback.parentElement];
  const labels = [...rescue.querySelectorAll("[data-reel]")];
  const navigation = rescue.querySelector(".preview-dots");
  const dots = [...navigation.querySelectorAll("button")];
  const openingLine = intro.querySelector("[data-opening-line]");
  const modes = rescue.querySelector(".film-modes");
  const modeButtons = [...modes.querySelectorAll("button")];
  const cutLabel = rescue.querySelector(".cut-label");
  const captions = labels.map(panel => panel.querySelector("p"));
  const gameplayText = captions.map(p => p.textContent);
  const coverText = openingLine.textContent;
  const stories = [
  {
    "key": "opening",
    "label": "The Toys Are Gone",
    "duration": 30,
    "cues": [
      [
        0.275,
        1.22,
        "Ready, Captain?"
      ],
      [
        1.59,
        2.24,
        "Go!"
      ],
      [
        3.48,
        5.075,
        "Catch me if you can!"
      ],
      [
        6.245,
        7.842,
        "Wait! The witch!"
      ],
      [
        7.905,
        9.996,
        "She is putting a curse on us!"
      ],
      [
        10.073,
        10.97,
        "Mine!"
      ],
      [
        11.012,
        11.832,
        "Help!"
      ],
      [
        12.01,
        13.677,
        "Hang on, Pip! I'm coming!"
      ],
      [
        22.185,
        23.912,
        "I'm a toy?!"
      ],
      [
        24.075,
        25.394,
        "She's got everyone!"
      ],
      [
        25.505,
        26.98,
        "I’ll save you all!"
      ]
    ]
  },
  {
    "key": "meadow",
    "label": "Something in the Grass",
    "duration": 19,
    "cues": [
      [
        5.55,
        7.45,
        "[Sand trickles]"
      ],
      [
        9.32,
        11.24,
        "[Leaves whip past]"
      ],
      [
        11.862,
        14.313,
        "Can’t even trust plants these days!"
      ]
    ]
  },
  {
    "key": "frost",
    "label": "The Quiet Lake",
    "duration": 20,
    "cues": [
      [
        5.0,
        6.798,
        "Brrr! It’s freezing!"
      ],
      [
        7.55,
        8.78,
        "[Boots slide across the ice]"
      ],
      [
        8.86,
        9.88,
        "Whoa!"
      ],
      [
        11.1,
        12.636,
        "Easy… easy…"
      ],
      [
        12.78,
        14.12,
        "[Ice scrapes]"
      ]
    ]
  },
  {
    "key": "ember",
    "label": "Beyond the Ash",
    "duration": 22,
    "cues": [
      [
        6.95,
        7.9,
        "[A rushing sound builds]"
      ],
      [
        7.937,
        8.957,
        "Whoa!"
      ],
      [
        9.12,
        10.277,
        "[Mochi exhales]"
      ],
      [
        10.312,
        11.448,
        "That was close!"
      ],
      [
        11.548,
        13.542,
        "Oh! I have an idea!"
      ],
      [
        14.82,
        16.18,
        "[Marshmallow sizzles]"
      ],
      [
        16.245,
        17.995,
        "[Mochi laughs]"
      ]
    ]
  }
].map(story => ({
    ...story, base: "media/story-" + story.key, version: "?v=films1",
    poster: "media/story-" + story.key + ".jpg",
  }));
  function subtitle(clip, at) {
    return clip.cues.find(([start, end]) => at >= start && at < end)?.[2] || clip.label;
  }
  const durations = [9.5, 7.5, 10.5, 11.5];
  // The opening and its carousel replay have independent playback positions.
  const opening = { ...stories[0], poster: film.poster };
  const gameplay = labels.map((panel, i) => ({ base: "media/world-" + panel.dataset.reel,
    version: "?v=" + (panel.dataset.revision || "548a"),
    poster: "media/world-" + panel.dataset.reel + "-poster.jpg?v=" + (panel.dataset.revision || "548a"),
    label: panel.dataset.description, duration: durations[i] }));

  let clips = gameplay;
  const posters = frames.map((frame, i) => {
    const image = document.createElement("img");
    image.className = "film-poster";
    image.alt = "";
    image.src = i ? clips[0].poster : opening.poster;
    image.hidden = i === 0;
    if (i) reelFallback.replaceWith(image);
    else film.before(image);
    frame.append(document.querySelector("#film-controls").content.cloneNode(true));
    return image;
  });
  const openingAction = document.createElement("strong");
  openingAction.textContent = "Play opening · 0:30";
  frames[0].querySelector(".film-toggle span").append(openingAction);
  const controls = frames.map(frame => ({
    toggle: frame.querySelector(".film-toggle"),
    sound: frame.querySelector(".film-sound"), time: frame.querySelector(".film-time"),
    progress: frame.querySelector("progress"),
  }));
  // Keep opening captions adjacent to the picture at every size, and gameplay captions on wide screens.
  // Move only the rail so the user-activated video and caption nodes stay intact.
  const wide = matchMedia("(min-width: 56rem) and (min-aspect-ratio: 5/4)");
  const captionAreas = [intro.querySelector(".intro-message"), rescue.querySelector(".chapter-copy")];
  const rails = frames.map(frame => frame.querySelector(".film-rail"));
  intro.setAttribute("data-cover", "");
  film.addEventListener("playing", function uncoverOpening() {
    if (film.id !== "opening-film") return;
    intro.removeAttribute("data-cover");
    film.removeEventListener("playing", uncoverOpening);
  });
  function placeRails() {
    rails.forEach((rail, i) => (i === 0 || wide.matches ? captionAreas[i] : frames[i]).append(rail));
  }
  wide.addEventListener("change", placeRails);
  placeRails();
  let section = 0, active = 0, pendingSeek = null;
  let current = opening;
  const positions = new Map();
  film.controls = false;

  function stamp(value) {
    return Math.floor(value / 60) + ":" + String(value % 60).padStart(2, "0");
  }
  function draw() {
    frames.forEach((frame, i) => {
      const clip = i ? clips[active] : opening;
      const live = current === clip;
      const at = live ? pendingSeek ?? film.currentTime : positions.get(clip) || 0;
      // Opus padding can add a few milliseconds to a whole-second story film.
      const duration = !clip.cues && live && film.readyState >= 1 && Number.isFinite(film.duration)
        ? film.duration : clip.duration;
      const playing = live && !film.paused && !film.ended;
      const ended = live && film.ended;
      const { toggle, sound, time, progress } = controls[i];
      const action = playing ? "Pause" : ended ? "Replay" : at > 0 ? "Resume" : "Play";
      toggle.setAttribute("aria-label", action + " " + (i ? labels[active].querySelector("h2").textContent : "trailer"));
      frame.toggleAttribute("data-playing", playing);
      sound.title = film.muted ? "Unmute" : "Mute";
      sound.setAttribute("aria-label", sound.title);
      sound.toggleAttribute("data-muted", film.muted);
      time.textContent = stamp(ended ? Math.ceil(duration) : Math.floor(at)) + " / " + stamp(Math.ceil(duration));
      progress.max = duration;
      progress.value = at;
      if (!i) {
        const line = intro.hasAttribute("data-cover") ? coverText : subtitle(opening, at);
        if (line !== openingLine.textContent) openingLine.textContent = line;
      } else {
        const line = clip.cues ? subtitle(clip, at) : gameplayText[active];
        if (captions[active].textContent !== line) captions[active].textContent = line;
      }
    });
  }
  function choose(index) {
    active = index;
    posters[1].src = clips[index].poster;
    rescue.dataset.scene = labels[index].dataset.preview;
    labels.forEach((panel, i) => {
      panel.hidden = i !== index;
      if (i === index) dots[i].setAttribute("aria-current", "true");
      else dots[i].removeAttribute("aria-current");
    });
  }
  function load(i, restart = false) {
    const clip = i ? clips[active] : opening;
    if (current === clip) return;
    positions.set(current, film.ended ? 0 : pendingSeek ?? film.currentTime);
    film.pause();
    if (section !== i) {
      posters[section].hidden = false;
      frames[i].insertBefore(film, posters[i]);
      posters[i].hidden = true;
    }
    section = i;
    current = clip;
    pendingSeek = restart ? 0 : positions.get(clip) || 0;
    // Keep the element that the visitor started so the next source can play with sound.
    film.id = i ? "gameplay-film" : "opening-film";
    film.poster = clip.poster;
    film.setAttribute("aria-label", clip.label);
    if (i) film.removeAttribute("aria-describedby");
    else film.setAttribute("aria-describedby", "opening-description");
    for (const source of film.querySelectorAll("source")) {
      source.src = clip.base + (source.type === "video/webm" ? ".webm" : ".mp4") + clip.version;
    }
    film.querySelector("a").href = clip.base + ".mp4" + clip.version;
    film.load();
    draw();
  }
  function play() {
    if (film.ended) film.currentTime = 0;
    film.play().catch(draw);
  }
  function toggle(i) {
    if (section === i && !film.paused && !film.ended) return film.pause();
    load(i);
    play();
  }
  controls.forEach(({ toggle: button, sound }, i) => {
    button.addEventListener("click", () => toggle(i));
    sound.addEventListener("click", () => { film.muted = !film.muted; draw(); });
  });
  film.addEventListener("click", () => toggle(section));
  film.addEventListener("loadedmetadata", () => {
    if (pendingSeek > 0) film.currentTime = Math.min(pendingSeek, film.duration);
    pendingSeek = null;
    draw();
  });
  for (const event of ["play", "pause", "timeupdate", "durationchange", "volumechange", "seeked", "emptied"]) {
    film.addEventListener(event, draw);
  }
  function inView() {
    const { top, bottom, height } = (section ? rescue : intro).getBoundingClientRect();
    return Math.min(innerHeight, bottom) - Math.max(0, top) >= height * .5;
  }
  film.addEventListener("ended", () => {
    draw();
    if (document.hidden || !inView()) return;
    if (!section) {
      setMode(false);
      choose(0);
      rescue.scrollIntoView({ behavior: "instant", block: "start" });
    } else choose((active + 1) % clips.length);
    load(1, true);
    play();
  });
  function setMode(story) {
    clips = story ? stories : gameplay;
    rescue.toggleAttribute("data-story", story);
    cutLabel.textContent = story ? "Story films · English captions" : "Gameplay · Build 548";
    modeButtons.forEach((button, i) => button.setAttribute("aria-pressed", String(i === Number(story))));
  }
  modeButtons.forEach((button, i) => button.addEventListener("click", () => {
    if (button.getAttribute("aria-pressed") === "true") return;
    setMode(i === 1);
    select(active, true);
  }));
  modes.hidden = false;
  function select(index, changedMode = false) {
    if (active === index && !changedMode) return;
    const wasPlaying = section === 1 && !film.paused && !film.ended;
    choose(index);
    if (section === 1) load(1);
    if (wasPlaying && !document.hidden && inView()) play();
    draw();
  }
  dots.forEach((dot, i) => dot.addEventListener("click", () => select(i)));
  navigation.addEventListener("keydown", event => {
    const index = dots.indexOf(event.target);
    if (index < 0 || event.altKey || event.ctrlKey || event.metaKey) return;
    const dest = { ArrowRight: (index + 1) % dots.length, ArrowLeft: (index + dots.length - 1) % dots.length,
      Home: 0, End: dots.length - 1 }[event.key];
    if (dest === undefined) return;
    event.preventDefault();
    select(dest);
    dots[dest].focus({ preventScroll: true });
  });

  const surface = controls[1].toggle;
  let swipe = null, skipClick = false;
  surface.addEventListener("pointerdown", event => {
    skipClick = false;
    swipe = event.isPrimary && event.pointerType !== "mouse"
      ? { x: event.clientX, y: event.clientY, id: event.pointerId } : null;
  });
  surface.addEventListener("pointercancel", () => { swipe = null; });
  surface.addEventListener("pointerup", event => {
    if (!swipe || swipe.id !== event.pointerId) return;
    const dx = event.clientX - swipe.x, dy = event.clientY - swipe.y;
    swipe = null;
    if (Math.abs(dx) < 40 || Math.abs(dx) < 1.5 * Math.abs(dy)) return;
    skipClick = true;
    select((active + (dx < 0 ? 1 : -1) + dots.length) % dots.length);
  });
  surface.addEventListener("click", event => {
    if (skipClick && event.detail) { event.stopImmediatePropagation(); event.preventDefault(); }
    skipClick = false;
  }, true);
  function pauseOffscreen() {
    if (document.hidden || !inView()) film.pause();
  }
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(pauseOffscreen, { threshold: [0, .5, 1] });
    observer.observe(intro);
    observer.observe(rescue);
  } else window.addEventListener("scroll", pauseOffscreen, { passive: true });
  document.addEventListener("visibilitychange", pauseOffscreen);
  window.addEventListener("pagehide", () => film.pause());
  function followHash() {
    const index = labels.findIndex(panel => location.hash.slice(1) === panel.dataset.preview);
    if (index < 0) return;
    film.pause();
    select(index);
    rescue.scrollIntoView({ behavior: "instant", block: "start" });
  }
  window.addEventListener("hashchange", followHash);
  navigation.hidden = false;
  followHash();
  draw();
})();
