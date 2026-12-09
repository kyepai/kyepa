// Play both background videos at a barely-perceptible crawl, like paint drying.
const videoA = document.querySelector(".bg-video-a");
const videoB = document.querySelector(".bg-video-b");
if (videoA) videoA.playbackRate = 0.4;
if (videoB) videoB.playbackRate = 0.3;

// Swap to the second video once the blur layer has crawled over 67% of the
// view (from the bottom), so the change happens while mostly hidden. Swaps
// back once the user scrolls back up past that point, toward the splash.
const SWAP_THRESHOLD = 0.67;
let usingSecondary = false;

// Track scroll progress over the first viewport height and expose it as a
// CSS variable, driving the blur layer crawling over the video and the
// splash copy being pushed up out of view.
function updateScrollProgress() {
  const progress = Math.min(1, Math.max(0, window.scrollY / window.innerHeight));
  document.documentElement.style.setProperty("--progress", progress.toFixed(4));

  const shouldUseSecondary = progress >= SWAP_THRESHOLD;
  if (shouldUseSecondary !== usingSecondary) {
    usingSecondary = shouldUseSecondary;
    if (videoA) videoA.classList.toggle("is-active", !usingSecondary);
    if (videoB) videoB.classList.toggle("is-active", usingSecondary);
  }
}

window.addEventListener("scroll", updateScrollProgress, { passive: true });
window.addEventListener("resize", updateScrollProgress);
updateScrollProgress();


// Two Books pop-up: same open/close pattern as the Techno Reclamation one.
const booksTrigger = document.getElementById("books-trigger");
const booksModal = document.getElementById("books-modal");
const booksClose = document.getElementById("books-close");

if (booksTrigger && booksModal) {
  booksTrigger.addEventListener("click", () => booksModal.showModal());
}
if (booksClose && booksModal) {
  booksClose.addEventListener("click", () => booksModal.close());
}
if (booksModal) {
  booksModal.addEventListener("click", (event) => {
    if (event.target === booksModal) booksModal.close();
  });
}

// Offers pop-up: same open/close pattern as the other modals. Multiple
// triggers on the page (footer CTA, the Club Athleten mention) share this
// class and all open the same modal.
const offersTriggers = document.querySelectorAll(".offers-trigger");
const offersModal = document.getElementById("offers-modal");
const offersClose = document.getElementById("offers-close");

if (offersModal) {
  offersTriggers.forEach((trigger) => {
    trigger.addEventListener("click", () => offersModal.showModal());
  });
}
if (offersClose && offersModal) {
  offersClose.addEventListener("click", () => offersModal.close());
}
if (offersModal) {
  offersModal.addEventListener("click", (event) => {
    if (event.target === offersModal) offersModal.close();
  });
}

// Open the Suite of Offers straight from a link, so other pages can point
// at it: /index.html#offers. The modal is opened by JavaScript and has no
// address of its own, which is why the long-read pages could not link to it
// before. Same idea as ?mgw on the campaign pop-up.
//
// The hash is cleared afterwards with replaceState so a reload, or a tap on
// Back, does not re-open the modal unexpectedly.
if (offersModal && window.location.hash === "#offers") {
  offersModal.showModal();
  history.replaceState(null, "", window.location.pathname + window.location.search);
}

// Top banner: clicking it jumps to the bottom of the page and opens the
// Offers modal, same destination as the "Click here to see suite of
// offers" link in the footer.
const heroBanner = document.getElementById("hero-banner");
if (heroBanner && offersModal) {
  function openOffersFromHero() {
    window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });
    offersModal.showModal();
  }

  heroBanner.addEventListener("click", openOffersFromHero);
  heroBanner.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openOffersFromHero();
    }
  });
}

// Suite of Offers: the Styled in Motion offers are rendered here from
// styling/styling.config.js rather than written into index.html, so the
// prices in this modal can never drift from the ones on /styling/.
// Edit them in that config file.
const homeStylingMount = document.getElementById("home-styling-offers");
const stylingOffers =
  window.STYLING_CONFIG &&
  window.STYLING_CONFIG.strings &&
  window.STYLING_CONFIG.strings.offers;

if (homeStylingMount && stylingOffers && stylingOffers.items) {
  const heading = document.createElement("h3");
  heading.className = "offer-group-title";
  heading.textContent = "Styled in Motion";

  const list = document.createElement("div");
  list.className = "offer-list";

  stylingOffers.items.forEach((item, index) => {
    const wrap = document.createElement("div");
    wrap.className = "offer-item";

    const name = document.createElement("p");
    name.className = "offer-name";
    name.appendChild(document.createTextNode(item.name + " "));

    // Not every offer carries a price.
    if (item.price) {
      const price = document.createElement("span");
      price.className = "offer-price";
      price.textContent = item.price;

      // A price that is a joke — "TBYD", "You ask me…" — carries its own
      // explanation in the config. Same affordance as /styling/: a real
      // button, the shared hover plate, and aria-describedby so the
      // answer is available without a mouse.
      if (item.priceInfo) {
        const priceWrap = document.createElement("span");
        priceWrap.className = "offer-price-wrap plate-trigger";

        const infoId = "home-priceinfo-" + index;

        const info = document.createElement("button");
        info.type = "button";
        info.className = "offer-info";
        info.setAttribute("aria-describedby", infoId);
        info.setAttribute("aria-label", "What \u201C" + item.price + "\u201D means");
        const glyph = document.createElement("span");
        glyph.setAttribute("aria-hidden", "true");
        glyph.textContent = "i";
        info.appendChild(glyph);

        const plate = document.createElement("span");
        plate.className = "hover-plate offer-info-plate";
        plate.id = infoId;
        plate.textContent = item.priceInfo;

        priceWrap.appendChild(price);
        priceWrap.appendChild(info);
        priceWrap.appendChild(plate);
        name.appendChild(priceWrap);
      } else {
        name.appendChild(price);
      }
    }

    const body = document.createElement("p");
    body.textContent = item.body || "";

    wrap.appendChild(name);
    wrap.appendChild(body);

    // Every offer here is actionable. A link card (Ceremonies & Stage) goes
    // to its own page; the rest go to the styling page's form, carrying the
    // offer name in ?offer= so it arrives already chosen. styling.js reads
    // that parameter — see the deep-link block there.
    const ctaLine = document.createElement("p");
    ctaLine.className = "offer-cta-line";
    const cta = document.createElement("a");
    cta.className = "offer-cta";
    if (item.link) {
      // The config's links are written relative to /styling/, and this modal
      // sits at the site root. A leading ../ means "up to the root", so it
      // just comes off; anything else is inside /styling/ and needs the
      // directory putting back on.
      cta.href = item.link.startsWith("../")
        ? item.link.slice(3)
        : "styling/" + item.link;
      cta.textContent = item.cta || "See More";
    } else {
      cta.href = "styling/index.html?offer=" +
        encodeURIComponent(item.name || "") + "#styling-waitlist";
      cta.textContent = "Talk to Me About This";
    }
    ctaLine.appendChild(cta);
    wrap.appendChild(ctaLine);

    list.appendChild(wrap);
  });

  // One link through to the full page, rather than repeating it per offer.
  const more = document.createElement("p");
  more.className = "offer-note";
  const link = document.createElement("a");
  link.href = "styling/index.html";
  link.textContent = "See the Styling Offers in Full";
  more.appendChild(link);

  homeStylingMount.appendChild(heading);
  homeStylingMount.appendChild(list);
  homeStylingMount.appendChild(more);
}

// Case Studies carousel.
//
// The sliding itself is CSS (scroll-snap on .cs-track), so swiping already
// works before any of this runs — and still works if this never runs. What
// follows only adds the arrows, the dots and the arrow keys on top, which is
// why the controls stay hidden until the very end of this block.
const csTrack = document.getElementById("cs-track");
const csSection = document.getElementById("case-studies");

if (csTrack && csSection) {
  const csSlides = Array.from(csTrack.querySelectorAll(".cs-slide"));
  const csPrev = document.getElementById("cs-prev");
  const csNext = document.getElementById("cs-next");
  const csDotsBox = document.getElementById("cs-dots");

  // Someone who has asked their system to reduce motion gets an instant jump
  // instead of a glide. Read fresh each time, since the setting can change
  // while the page is open.
  function csSmooth() {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ? "auto"
      : "smooth";
  }

  // Where the middle of the scrolling box currently is.
  function csViewCentre() {
    return csTrack.scrollLeft + csTrack.clientWidth / 2;
  }

  // Which slide is showing? Whichever one's middle is nearest the middle of
  // the box. Measuring centres rather than left edges is what makes the
  // peeking layout work: on a phone the slide is 84% wide and sits centred,
  // so its left edge is nowhere near the left edge of the track.
  //
  // Reading the live scroll position rather than storing an index means a
  // swipe and a button press can never disagree about where we are.
  function csCurrentIndex() {
    const centre = csViewCentre();
    let best = 0;
    let bestGap = Infinity;
    csSlides.forEach((slide, i) => {
      const slideCentre = slide.offsetLeft + slide.offsetWidth / 2;
      const gap = Math.abs(slideCentre - centre);
      if (gap < bestGap) {
        bestGap = gap;
        best = i;
      }
    });
    return best;
  }

  function csGoTo(index) {
    const clamped = Math.max(0, Math.min(csSlides.length - 1, index));
    const slide = csSlides[clamped];
    // Centre the slide rather than left-align it, so this lands exactly where
    // scroll-snap wants it. Aim at the left edge instead and the browser
    // would snap again straight afterwards, which reads as a double-jump.
    // scrollTo clamps a negative or over-long value by itself.
    const left = slide.offsetLeft - (csTrack.clientWidth - slide.offsetWidth) / 2;
    csTrack.scrollTo({ left: left, behavior: csSmooth() });
  }

  // Build one dot per slide. Done here rather than in the HTML so the dots
  // can never fall out of step with the number of slides.
  const csDots = csSlides.map((slide, i) => {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = "cs-dot";
    // The slide's own aria-label reads "1 of 3: SAFE Harbour"; take the name.
    const name = (slide.getAttribute("aria-label") || "").split(": ").pop();
    dot.setAttribute("aria-label", "Go to " + name);
    dot.addEventListener("click", () => csGoTo(i));
    csDotsBox.appendChild(dot);
    return dot;
  });

  function csSync() {
    const current = csCurrentIndex();
    // The slide in the middle is at full strength; its neighbours, which show
    // only as a sliver at the screen edge, are dimmed by the stylesheet.
    csSlides.forEach((slide, i) => {
      slide.classList.toggle("cs-slide--active", i === current);
    });
    csDots.forEach((dot, i) => {
      // aria-current, not aria-selected: these are buttons, not tabs.
      if (i === current) dot.setAttribute("aria-current", "true");
      else dot.removeAttribute("aria-current");
    });
    csPrev.disabled = current === 0;
    csNext.disabled = current === csSlides.length - 1;
  }

  // Scroll fires many times per swipe, so the sync is held until the browser
  // is about to paint. Without this it would run on every pixel moved.
  let csPending = false;
  csTrack.addEventListener("scroll", () => {
    if (csPending) return;
    csPending = true;
    window.requestAnimationFrame(() => {
      csPending = false;
      csSync();
    });
  }, { passive: true });

  csPrev.addEventListener("click", () => csGoTo(csCurrentIndex() - 1));
  csNext.addEventListener("click", () => csGoTo(csCurrentIndex() + 1));

  // Left/right move one whole slide. preventDefault stops the browser's own
  // scroll-by-a-nudge, which fights the snapping and lands between slides.
  csTrack.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      csGoTo(csCurrentIndex() - 1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      csGoTo(csCurrentIndex() + 1);
    }
  });

  // If a logo is missing or fails to load, show the typographic panel instead
  // of a broken-image icon. The `complete && naturalWidth === 0` check catches
  // an image that already failed before this script ran.
  csTrack.querySelectorAll(".cs-mark").forEach((img) => {
    function useFallback() {
      const figure = img.closest(".cs-figure");
      if (figure) figure.classList.add("cs-figure--fallback");
    }
    img.addEventListener("error", useFallback);
    if (img.complete && img.naturalWidth === 0) useFallback();
  });

  // Only now are the controls worth showing.
  csSection.classList.add("cs-ready");
  csSync();
  window.addEventListener("resize", csSync);
}
