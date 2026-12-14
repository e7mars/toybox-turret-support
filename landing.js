(() => {
  "use strict";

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
