(() => {
  "use strict";

  // Treat a vertical wheel burst as one section change, including its momentum.
  const chapters = [...document.querySelectorAll(".chapter")];
  let previousWheel = -Infinity, accumulated = 0, handled = false;
  window.addEventListener("wheel", event => {
    if (event.defaultPrevented || !event.cancelable || event.ctrlKey || event.shiftKey ||
        Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return;
    const now = performance.now();
    if (now - previousWheel > 190) { accumulated = 0; handled = false; }
    previousWheel = now;
    const inner = event.target.closest?.("[data-slide-overflow]");
    const down = event.deltaY > 0;
    if (inner && inner.scrollHeight > inner.clientHeight + 1 &&
        (down ? inner.scrollTop + inner.clientHeight < inner.scrollHeight - 1 : inner.scrollTop > 1)) {
      handled = true;
      return;
    }
    event.preventDefault();
    if (handled) return;
    const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? innerHeight : 1;
    accumulated += event.deltaY * unit;
    if (Math.abs(accumulated) < 12) return;
    handled = true;
    const nearest = chapters.reduce((best, chapter) =>
      Math.abs(chapter.getBoundingClientRect().top) < Math.abs(best.getBoundingClientRect().top) ? chapter : best);
    const next = chapters[chapters.indexOf(nearest) + Math.sign(accumulated)];
    next?.scrollIntoView({ block: "start", behavior: "auto" });
  }, { passive: false });

  const storefronts = {
    ios: { href: "https://apps.apple.com/app/id6819098586", published: false },
    android: { href: "", published: false },
  };

  for (const link of document.querySelectorAll("[data-store-link]")) {
    const store = storefronts[link.dataset.storeLink];
    if (!store?.published || !store.href) continue;
    link.href = store.href;
    link.hidden = false;
    link.closest(".stores").hidden = false;
  }

  const title = document.querySelector("#download-title");
  const anyStore = Object.values(storefronts).some(store => store.published && store.href);
  if (anyStore) {
    title.textContent = "Get Toybox Survival";
    document.querySelector(".release-jump").textContent = "Get the game ↓";
  }
})();
