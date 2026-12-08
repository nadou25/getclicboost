const header = document.querySelector("[data-header]");
const navToggle = document.querySelector("[data-nav-toggle]");
const nav = document.querySelector("[data-nav]");
const parallaxImage = document.querySelector("[data-parallax]");
const progress = document.querySelector("[data-progress]");
const revealItems = document.querySelectorAll(".reveal, [data-stagger], .intro-stats");
const HERO_SCALE = 1.02;
const SETTLE_DELAY_MS = 1500;
const COUNT_DURATION_MS = 1400;
const filterButtons = document.querySelectorAll("[data-filter]");
const pieces = document.querySelectorAll("[data-piece]");
const toast = document.querySelector("[data-toast]");
const form = document.querySelector("[data-form]");
const formStatus = document.querySelector("[data-form-status]");
const typeSelect = document.querySelector("[data-type]");

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function updateHeader() {
  header?.classList.toggle("is-scrolled", window.scrollY > 24);
}

function updateProgress() {
  if (!progress) return;
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  const amount = scrollable > 0 ? window.scrollY / scrollable : 0;
  progress.style.transform = `scaleX(${Math.min(Math.max(amount, 0), 1)})`;
}

function updateParallax() {
  if (!parallaxImage || prefersReducedMotion) return;
  const offset = Math.min(window.scrollY * 0.09, 46);
  parallaxImage.style.transform = `translateY(${offset}px) scale(${HERO_SCALE})`;
}

function showToast(message) {
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add("is-visible");
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => toast.classList.remove("is-visible"), 2600);
}

function onEnter(target) {
  if (target.hasAttribute("data-stagger")) {
    window.setTimeout(() => target.classList.add("is-settled"), SETTLE_DELAY_MS);
  }
  if (target.classList.contains("intro-stats")) countUp(target);
}

function countUp(stats) {
  stats.querySelectorAll("[data-count]").forEach((el) => {
    const end = Number(el.dataset.count);
    const suffix = el.dataset.suffix || "";
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min((now - start) / COUNT_DURATION_MS, 1);
      el.textContent = `${Math.round(end * (1 - Math.pow(1 - t, 3)))}${suffix}`;
      if (t < 1) window.requestAnimationFrame(tick);
    };
    el.textContent = `0${suffix}`;
    window.requestAnimationFrame(tick);
  });
}

function setMenu(open) {
  header?.classList.toggle("menu-open", open);
  navToggle?.setAttribute("aria-expanded", String(open));
  navToggle?.setAttribute("aria-label", open ? "Close menu" : "Open menu");
}

updateHeader();
updateProgress();
updateParallax();
window.addEventListener("scroll", () => {
  updateHeader();
  updateProgress();
  updateParallax();
}, { passive: true });

navToggle?.addEventListener("click", () => setMenu(!header.classList.contains("menu-open")));
nav?.addEventListener("click", (event) => {
  if (event.target.closest("a")) setMenu(false);
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") setMenu(false);
});

if ("IntersectionObserver" in window && !prefersReducedMotion) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        onEnter(entry.target);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });
  revealItems.forEach((item) => observer.observe(item));
  window.setTimeout(() => revealItems.forEach((item) => item.classList.add("is-visible")), 4000);
} else {
  revealItems.forEach((item) => item.classList.add("is-visible"));
}

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const filter = button.dataset.filter;
    filterButtons.forEach((item) => {
      item.classList.toggle("is-active", item === button);
      item.setAttribute("aria-pressed", String(item === button));
    });
    pieces.forEach((piece) => {
      piece.classList.toggle("is-hidden", !(filter === "all" || piece.dataset.piece === filter));
    });
  });
});

pieces.forEach((piece) => {
  const title = piece.querySelector("h3")?.textContent || "This piece";
  piece.querySelector(".piece-photo")?.addEventListener("click", () => {
    showToast(`${title}: stop by the studio to see it in person.`);
  });
});

document.querySelectorAll("[data-pick]").forEach((link) => {
  link.addEventListener("click", () => {
    if (typeSelect) typeSelect.value = link.dataset.pick;
  });
});

form?.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = form.elements.name;
  const email = form.elements.email;
  const type = form.elements.type;
  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim());
  const checks = [
    [name, name.value.trim().length > 1],
    [email, emailOk],
    [type, type.value !== ""],
  ];
  let firstBad = null;
  checks.forEach(([field, ok]) => {
    field.setAttribute("aria-invalid", String(!ok));
    if (!ok && !firstBad) firstBad = field;
  });
  formStatus.classList.toggle("is-error", Boolean(firstBad));
  if (firstBad) {
    formStatus.textContent = "Please add your name, a valid email and what you are interested in.";
    firstBad.focus();
    return;
  }
  formStatus.textContent = "Thanks, this is a demo, so nothing was sent.";
  form.reset();
});
