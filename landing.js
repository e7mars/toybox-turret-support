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

  const handle = "toyboxsurvival";
  const socials = {
    instagram: `https://www.instagram.com/${handle}/`,
    tiktok: `https://www.tiktok.com/@${handle}`,
    facebook: `https://www.facebook.com/${handle}`,
    x: `https://x.com/${handle}`,
    youtube: `https://www.youtube.com/@${handle}`,
  };
  // Add a platform here after claiming its official profile and checking the URL.
  const publishedSocials = [];

  for (const link of document.querySelectorAll("[data-store-link]")) {
    const store = storefronts[link.dataset.storeLink];
    if (!store?.published || !store.href) continue;
    link.href = store.href;
    link.hidden = false;
    link.closest("[data-store]").querySelector("[data-store-status]").hidden = true;
  }

  const title = document.querySelector("#download-title");
  const save = document.querySelector("[data-save-link]");
  const anyStore = Object.values(storefronts).some(store => store.published && store.href);
  if (anyStore) {
    title.textContent = "Get Toybox Survival";
    document.querySelector(".release-jump").textContent = "Get the game ↓";
  } else {
    save.hidden = false;
    save.addEventListener("click", async () => {
      const url = document.querySelector('link[rel="canonical"]').href;
      const status = document.querySelector("[data-copy-status]");
      const fallback = document.querySelector(".copy-fallback");
      try {
        await navigator.clipboard.writeText(url);
        fallback.hidden = true;
        status.textContent = "Website link copied.";
      } catch {
        fallback.value = url;
        fallback.hidden = false;
        fallback.focus();
        fallback.select();
        status.textContent = "Copy the selected link to keep it.";
      }
    });
  }

  const socialLinks = [...document.querySelectorAll("[data-social-link]")];
  for (const link of socialLinks) {
    const platform = link.dataset.socialLink;
    if (!publishedSocials.includes(platform)) continue;
    link.href = socials[platform];
    link.closest("li").hidden = false;
  }

  const socialStatus = document.querySelector("[data-social-status]");
  if (socialLinks.every(link => !link.closest("li").hidden)) {
    socialStatus.hidden = true;
  } else if (socialLinks.some(link => !link.closest("li").hidden)) {
    socialStatus.textContent = "More social profiles coming soon.";
  }
})();
