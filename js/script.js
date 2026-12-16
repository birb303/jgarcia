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
// PROJECT TABS - filter cards by Web / Editing
// =============================================
const projectTabs = document.querySelectorAll(".project-tabs .pill-tab");
const projectItems = document.querySelectorAll(".project-container [data-category]");

function selectProjectTab(tab) {
  projectTabs.forEach((t) => {
    const selected = t === tab;
    t.setAttribute("aria-selected", selected);
    t.tabIndex = selected ? 0 : -1;
  });
  projectItems.forEach((item) => {
    item.hidden = item.dataset.category !== tab.dataset.filter;
  });
  if (window.AOS) AOS.refresh();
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
