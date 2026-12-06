// The share page: the browser's own share sheet where there is one, and the Mastodon button,
// which has to ask for the server first. Everything else on that page is a plain link or a copy
// button (motion.ts). Bundled, not inline: the site's CSP blocks inline scripts.
for (const b of document.querySelectorAll<HTMLButtonElement>("[data-share-native]")) {
  if (typeof navigator.share !== "function") continue;
  b.closest<HTMLElement>("[data-share-native-item]")?.removeAttribute("hidden");
  b.addEventListener("click", () => {
    // Closing the sheet rejects the promise; that is not an error.
    navigator.share({ title: b.dataset.shareTitle, text: b.dataset.shareText, url: b.dataset.shareUrl }).catch(() => {});
  });
}

for (const form of document.querySelectorAll<HTMLFormElement>("[data-share-mastodon]")) {
  const input = form.querySelector<HTMLInputElement>("input");
  if (!input) continue;
  form.hidden = false;
  input.addEventListener("input", () => input.setCustomValidity(""));
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    // "@me@example.social", "https://example.social/@me" and "example.social" all name the same server.
    const host = input.value.trim().replace(/^https?:\/\//i, "").replace(/^.*@/, "").split(/[/?#]/)[0].toLowerCase();
    if (!/^[a-z0-9-]+(\.[a-z0-9-]+)+(:\d+)?$/.test(host)) {
      input.setCustomValidity(input.placeholder);
      input.reportValidity();
      return;
    }
    window.open(`https://${host}/share?text=${encodeURIComponent(form.dataset.shareText ?? "")}`, "_blank", "noopener,noreferrer");
  });
}
