/* ==========================================================================
   Shared behaviour for the long-read pages (/movement/, /techno-reclamation/)
   ==========================================================================
   These two pages are plain prose — no config, no renderer — so unlike
   /styling/ and /weddings/ they have nothing of their own to set --progress.
   Without it the nav plate never fades in and the blur layer never moves,
   and the page looks subtly unlike the rest of the site.

   This is the homepage's updateScrollProgress and nothing else. The homepage
   version also crossfades to a second video at 67% scroll; these pages carry
   only one video, so that part is deliberately left out.
   ========================================================================== */
(function () {
  "use strict";

  function updateScrollProgress() {
    var progress = Math.min(1, Math.max(0, window.scrollY / window.innerHeight));
    document.documentElement.style.setProperty("--progress", progress.toFixed(4));
  }

  window.addEventListener("scroll", updateScrollProgress, { passive: true });
  window.addEventListener("resize", updateScrollProgress);
  updateScrollProgress();

  // Same barely-perceptible crawl as the homepage.
  var video = document.querySelector(".bg-video-a");
  if (video) video.playbackRate = 0.4;
})();
