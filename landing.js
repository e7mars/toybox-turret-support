(() => {
  "use strict";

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

  const socialLinks = [...document.querySelectorAll("[data-social-link]")];
  for (const link of socialLinks) {
    const platform = link.dataset.socialLink;
    if (!publishedSocials.includes(platform)) continue;
    link.href = socials[platform];
    link.hidden = false;
    link.previousElementSibling.hidden = true;
  }

  const socialStatus = document.querySelector("[data-social-status]");
  if (socialLinks.every(link => !link.hidden)) {
    socialStatus.hidden = true;
  } else if (socialLinks.some(link => !link.hidden)) {
    socialStatus.textContent = "More social profiles coming soon.";
  }
})();
