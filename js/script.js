const primaryNav = document.querySelector(".primary-navigation");
const navToggle = document.querySelector(".mobile-nav-toggle");
const navLinks = document.querySelectorAll(".nav-link");

navToggle.addEventListener("click", () => {
  const visibility = primaryNav.getAttribute("data-visible");

  if (visibility === "false") {
    primaryNav.setAttribute("data-visible", true);
    navToggle.setAttribute("aria-expanded", true);
  } else {
    primaryNav.setAttribute("data-visible", false);
    navToggle.setAttribute("aria-expanded", false);
  }
});

navLinks.forEach((link) => {
  link.addEventListener("click", () => {
    primaryNav.setAttribute("data-visible", false);
    navToggle.setAttribute("aria-expanded", false);
  });
});

// =============================================
// STICKY HEADER - Hide on scroll down, show on scroll up
// =============================================
const headerWrapper = document.querySelector(".line");
let lastScrollY = window.scrollY;
let ticking = false;

function updateHeader() {
  const currentScrollY = window.scrollY;
  
  // Add shadow when scrolled
  if (currentScrollY > 50) {
    headerWrapper.classList.add("header-scrolled");
  } else {
    headerWrapper.classList.remove("header-scrolled");
  }
  
  // Hide/show header based on scroll direction
  if (currentScrollY > lastScrollY && currentScrollY > 100) {
    // Scrolling down & past 100px - hide header
    headerWrapper.classList.add("header-hidden");
  } else {
    // Scrolling up - show header
    headerWrapper.classList.remove("header-hidden");
  }
  
  lastScrollY = currentScrollY;
  ticking = false;
}

window.addEventListener("scroll", () => {
  if (!ticking) {
    window.requestAnimationFrame(() => {
      updateHeader();
    });
    ticking = true;
  }
});

// =============================================
// MARQUEE - repeat the list so it fills wide screens
// =============================================
const slide = document.querySelector(".slide");
for (let i = 0; i < 6; i++) {
  const copy = slide.cloneNode(true);
  copy.setAttribute("aria-hidden", "true"); // screen readers hear it once
  slide.after(copy);
}

// =============================================
// PROJECT TABS - filter cards by Web / Editing
// =============================================
const projectTabs = document.querySelectorAll(".project-tabs .pill-tab");
const projectContainer = document.querySelector(".project-container");
const projectItems = projectContainer.querySelectorAll("[data-category]");
let projectFade;

function selectProjectTab(tab) {
  if (tab.getAttribute("aria-selected") === "true") return;
  projectTabs.forEach((t, i) => {
    const selected = t === tab;
    if (selected) tab.parentElement.style.setProperty("--tab", i); // slides the blue pill
    t.setAttribute("aria-selected", selected);
    t.tabIndex = selected ? 0 : -1;
  });
  projectItems.forEach((item) => {
    item.hidden = item.dataset.category !== tab.dataset.filter;
  });
  if (window.AOS) AOS.refresh();

  // The new projects rise in softly
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  projectFade?.cancel();
  projectFade = projectContainer.animate(
    [{ opacity: 0, transform: "translateY(16px)" }, { opacity: 1, transform: "none" }],
    { duration: 500, easing: "cubic-bezier(0.2, 0.7, 0.2, 1)" }
  );
}

projectTabs.forEach((tab, i) => {
  tab.addEventListener("click", () => selectProjectTab(tab));
  tab.addEventListener("keydown", (e) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    const step = e.key === "ArrowRight" ? 1 : projectTabs.length - 1;
    const next = projectTabs[(i + step) % projectTabs.length];
    next.focus();
    selectProjectTab(next);
  });
});

// =============================================
// EDITING TAB - hover previews and video player
// =============================================
const videoPlayer = document.querySelector("#videoPlayer");
const playerVideo = videoPlayer.querySelector("video");
const playerLink = videoPlayer.querySelector(".video-player-link");
const playerError = videoPlayer.querySelector(".video-player-error");
const canPreview = window.matchMedia("(hover: hover) and (prefers-reduced-motion: no-preference)");

function stopPreview(card) {
  card.querySelector("video").pause();
  card.classList.remove("previewing");
}

document.querySelectorAll(".video-card").forEach((card) => {
  const preview = card.querySelector("video");

  card.addEventListener("mouseenter", () => {
    if (!canPreview.matches) return;
    if (!preview.src) preview.src = preview.dataset.src;
    preview.currentTime = 0;
    preview
      .play()
      .then(() => {
        if (!preview.paused) card.classList.add("previewing");
      })
      .catch(() => {}); // the cover image stays if the preview can't play
  });
  card.addEventListener("mouseleave", () => stopPreview(card));

  card.addEventListener("click", () => {
    const { video, instagram } = card.dataset;
    stopPreview(card);
    playerError.hidden = true;
    playerLink.hidden = !instagram;
    if (instagram) playerLink.href = instagram;
    playerVideo.poster = card.querySelector("img").src;
    playerVideo.src = video;
    videoPlayer.showModal();
    playerVideo.play().catch(() => {}); // the visitor can still press play
  });
});

playerVideo.addEventListener("error", () => {
  if (playerVideo.getAttribute("src")) playerError.hidden = false;
});

videoPlayer.querySelector(".video-player-close").addEventListener("click", () => videoPlayer.close());

// A click on the dark area around the video closes it
videoPlayer.addEventListener("click", (e) => {
  if (e.target === videoPlayer) videoPlayer.close();
});

// Runs for the button, the Esc key and outside clicks
videoPlayer.addEventListener("close", () => {
  playerVideo.pause();
  playerVideo.removeAttribute("src");
  playerVideo.load();
});

// Arrows move the video row by as many full cards as fit on screen
const videoRow = document.querySelector(".video-row");
const prevVideos = document.querySelector(".video-arrow-prev");
const nextVideos = document.querySelector(".video-arrow-next");

function updateVideoArrows() {
  prevVideos.disabled = videoRow.scrollLeft < 10;
  nextVideos.disabled = videoRow.scrollLeft + videoRow.clientWidth > videoRow.scrollWidth - 10;
}

// From the start of one card to the start of the next
function videoStep() {
  const [first, second] = videoRow.children;
  return second.getBoundingClientRect().left - first.getBoundingClientRect().left;
}

function scrollVideos(direction) {
  const step = videoStep();
  const edge = parseFloat(getComputedStyle(videoRow).paddingLeft);
  const gap = parseFloat(getComputedStyle(videoRow).columnGap);
  const cards = Math.max(1, Math.floor((videoRow.clientWidth - 2 * edge + gap + 1) / step));
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  videoRow.scrollBy({ left: direction * cards * step, behavior: calm ? "auto" : "smooth" });
}

prevVideos.addEventListener("click", () => scrollVideos(-1));
nextVideos.addEventListener("click", () => scrollVideos(1));
videoRow.addEventListener("scroll", updateVideoArrows, { passive: true });
// Also runs when the Editing tab opens, since the row has no size until then
new ResizeObserver(updateVideoArrows).observe(videoRow);

// Drag the row with a mouse, like a swipe. Touch screens already scroll it.
let drag = null;
let dragEnded = 0;
let settleTimer;

videoRow.addEventListener("pointerdown", (e) => {
  if (e.pointerType !== "mouse" || e.button !== 0) return;
  drag = { startX: e.clientX, startScroll: videoRow.scrollLeft, x: e.clientX, time: e.timeStamp, speed: 0, moved: false };
});

window.addEventListener("pointermove", (e) => {
  if (!drag || e.pointerType !== "mouse") return;
  if (!e.buttons) return endDrag(); // released outside the window
  const distance = e.clientX - drag.startX;
  if (!drag.moved) {
    if (Math.abs(distance) < 6) return; // a small shake is still a click
    drag.moved = true;
    clearTimeout(settleTimer);
    videoRow.classList.remove("settling");
    videoRow.classList.add("dragging");
  }
  drag.speed = (e.clientX - drag.x) / Math.max(1, e.timeStamp - drag.time);
  drag.x = e.clientX;
  drag.time = e.timeStamp;
  videoRow.scrollLeft = drag.startScroll - distance;
});

function endDrag(e) {
  if (!drag) return;
  const { moved, speed, time } = drag;
  drag = null;
  if (!moved) return;
  dragEnded = performance.now();

  // Glide to the nearest card, further after a quick flick
  const step = videoStep();
  const flick = e && e.timeStamp - time < 80 ? speed * 250 : 0;
  const target = Math.round((videoRow.scrollLeft - flick) / step) * step;
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  videoRow.classList.replace("dragging", "settling");
  videoRow.scrollTo({ left: target, behavior: calm ? "auto" : "smooth" });
  settleTimer = setTimeout(() => videoRow.classList.remove("settling"), 700);
}

window.addEventListener("pointerup", endDrag);
window.addEventListener("pointercancel", endDrag);
// Stops the browser from dragging the cover picture instead
videoRow.addEventListener("dragstart", (e) => e.preventDefault());
// Letting go after a drag should not open the video
videoRow.addEventListener("click", (e) => {
  if (e.detail && performance.now() - dragEnded < 100) {
    e.preventDefault();
    e.stopPropagation();
  }
}, true);

// About portrait: the head turns toward the mouse, or toward the last tap on phones
const portrait = document.querySelector(".about-portrait");
const portraitFolder = "assets/img/portrait/";
// Clockwise from the right, one picture for every 45 degrees
const portraitDirections = [
  "right", "down-right", "down", "down-left", "left", "up-left", "up", "up-right",
];
const portraitImages = {}; // filled in as each picture finishes loading
const lessMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let pointer = null;
let portraitFrame = 0;

function turnPortrait() {
  portraitFrame = 0;
  let direction = "center";

  if (pointer && !lessMotion.matches) {
    const box = portrait.getBoundingClientRect();
    const x = pointer.x - (box.left + box.width / 2);
    const y = pointer.y - (box.top + box.height * 0.42); // middle of the headset
    if (Math.hypot(x, y) > box.width * 0.18) {
      const eighth = Math.round(Math.atan2(y, x) / (Math.PI / 4));
      direction = portraitDirections[(eighth + 8) % 8];
    }
  }

  const next = direction === "center" || portraitImages[direction] ? direction : "center";
  const src = `${portraitFolder}${next}.webp`;
  if (portrait.getAttribute("src") !== src) portrait.src = src;
}

function queuePortrait() {
  if (!portraitFrame) portraitFrame = requestAnimationFrame(turnPortrait);
}

function lookAt(event) {
  pointer = { x: event.clientX, y: event.clientY };
  queuePortrait();
}

function lookAhead() {
  pointer = null;
  queuePortrait();
}

// Load the other pictures only when the About section is getting close
new IntersectionObserver(
  (entries, observer) => {
    if (lessMotion.matches || !entries.some((entry) => entry.isIntersecting)) return;
    observer.disconnect();
    portraitDirections.forEach((direction) => {
      const image = new Image();
      image.src = `${portraitFolder}${direction}.webp`;
      image
        .decode()
        .then(() => {
          portraitImages[direction] = image;
          queuePortrait();
        })
        .catch(() => {}); // a missing picture just means the head stays forward
    });
  },
  { rootMargin: "600px" }
).observe(portrait);

document.addEventListener("pointerdown", lookAt, { passive: true });
document.addEventListener(
  "pointermove",
  (event) => {
    if (event.pointerType !== "touch") lookAt(event);
  },
  { passive: true }
);
document.documentElement.addEventListener("pointerleave", (event) => {
  if (event.pointerType !== "touch") lookAhead();
});
window.addEventListener("blur", lookAhead);
window.addEventListener("scroll", queuePortrait, { passive: true });
lessMotion.addEventListener("change", queuePortrait);

// =============================================
// HERO - headline appears line by line
// =============================================
const headline = document.querySelector(".hero-h1");

function playHeadline() {
  const text = headline.textContent.trim();

  // Put each word in a span to see which words share a line
  const words = text.split(/\s+/).map((word) => {
    const span = document.createElement("span");
    span.textContent = word;
    return span;
  });
  headline.replaceChildren(...words.flatMap((span) => [span, " "]));

  const lines = [];
  let lastTop = null;
  words.forEach((span) => {
    if (span.offsetTop !== lastTop) lines.push([]);
    lastTop = span.offsetTop;
    lines[lines.length - 1].push(span.textContent);
  });

  const pieces = lines.map((line, index) => {
    const piece = document.createElement("span");
    piece.className = "hero-line";
    piece.style.setProperty("--line", index);
    piece.textContent = line.join(" ") + " ";
    return piece;
  });
  headline.replaceChildren(...pieces);
  headline.classList.add("is-split");

  // Back to plain text afterwards, so it wraps normally if the screen turns
  pieces[pieces.length - 1].addEventListener("animationend", () => {
    headline.textContent = text;
    headline.classList.replace("is-split", "is-done");
  });
}

if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  // Wait for the font (one second at most), because it decides where lines break
  Promise.race([
    document.fonts.ready,
    new Promise((resolve) => setTimeout(resolve, 1000)),
  ]).then(playHeadline);
}
