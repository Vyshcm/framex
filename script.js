const body = document.body;
const intro = document.querySelector("#intro");
const introVideo = document.querySelector("#introVideo");
const introSkip = document.querySelector("#introSkip");
const siteShell = document.querySelector("#siteShell");
const navbar = document.querySelector("#navbar");
const navLinks = document.querySelector("#navLinks");
const menuToggle = document.querySelector("#menuToggle");
const particles = document.querySelector("#particles");
const cursorGlow = document.querySelector("#cursorGlow");
const hero = document.querySelector(".hero");
const heroMedia = document.querySelector(".hero-media-wrap");
const mediaFrame = document.querySelector(".media-frame");
const services = document.querySelector(".services");

let homepageShown = false;

const animateHero = () => {
  if (!window.gsap) {
    document.querySelectorAll(".hero .reveal").forEach((element) => element.classList.add("is-visible"));
    return;
  }

  const timeline = gsap.timeline({ defaults: { ease: "power3.out" } });

  timeline
    .fromTo(navbar, { y: -28, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9 })
    .to(".hero-label", { opacity: 1, filter: "blur(0px)", y: 0, duration: 0.75 }, "-=0.38")
    .to(".hero-title", { opacity: 1, filter: "blur(0px)", y: 0, duration: 0.01 }, "-=0.45")
    .fromTo(".hero-word", { y: 42, opacity: 0, filter: "blur(16px)" }, { y: 0, opacity: 1, filter: "blur(0px)", duration: 0.9, stagger: 0.09 }, "-=0.35")
    .to(".hero-copy", { opacity: 1, filter: "blur(0px)", y: 0, duration: 0.85 }, "-=0.48")
    .to(".hero-actions", { opacity: 1, filter: "blur(0px)", y: 0, duration: 0.75 }, "-=0.52")
    .fromTo(".hero-media-wrap", { opacity: 0, y: 34, scale: 0.965, filter: "blur(14px)" }, { opacity: 1, y: 0, scale: 1, filter: "blur(0px)", duration: 1.05 }, "-=0.78")
    .fromTo(".floating-card", { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.75, stagger: 0.08 }, "-=0.45");
};

// Reveal the homepage after the intro video ends, is skipped, or fails.
const showHomepage = () => {
  if (homepageShown) return;
  homepageShown = true;

  intro.classList.add("is-hidden");
  siteShell.classList.add("is-visible");
  siteShell.removeAttribute("aria-hidden");
  body.classList.remove("intro-active");
  animateHero();

  window.setTimeout(() => {
    introVideo.pause();
  }, 900);
};

introVideo.addEventListener("ended", showHomepage);
introVideo.addEventListener("error", showHomepage);
introVideo.addEventListener("stalled", () => window.setTimeout(showHomepage, 1200), { once: true });
introSkip.addEventListener("click", showHomepage);

// Browsers can occasionally block autoplay; fail open into the homepage.
window.addEventListener("load", () => {
  const playAttempt = introVideo.play();
  if (playAttempt && typeof playAttempt.catch === "function") {
    playAttempt.catch(showHomepage);
  }

  window.setTimeout(() => {
    if (!homepageShown && introVideo.readyState === 0) showHomepage();
  }, 2600);
});

const setNavbarState = () => {
  navbar.classList.toggle("is-scrolled", window.scrollY > 24);
};

setNavbarState();
window.addEventListener("scroll", setNavbarState, { passive: true });

menuToggle.addEventListener("click", () => {
  const isOpen = navLinks.classList.toggle("is-open");
  menuToggle.classList.toggle("is-open", isOpen);
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
});

navLinks.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    navLinks.classList.remove("is-open");
    menuToggle.classList.remove("is-open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open menu");
  });
});

// Lightweight floating particles for depth.
if (particles) {
  const fragment = document.createDocumentFragment();
  const count = window.innerWidth < 640 ? 34 : 64;

  for (let index = 0; index < count; index += 1) {
    const particle = document.createElement("span");
    particle.className = "particle";
    particle.style.left = `${Math.random() * 100}%`;
    particle.style.setProperty("--duration", `${10 + Math.random() * 18}s`);
    particle.style.setProperty("--delay", `${Math.random() * -18}s`);
    fragment.appendChild(particle);
  }

  particles.appendChild(fragment);
}

// Intersection Observer reveal animations.
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      revealObserver.unobserve(entry.target);
    });
  },
  { threshold: 0.14, rootMargin: "0px 0px -50px 0px" }
);

document.querySelectorAll(".reveal").forEach((element) => {
  revealObserver.observe(element);
});

// Count-up animation for the added About Framex stats.
const countObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const element = entry.target;
      const target = Number(element.dataset.countTo || 0);
      const duration = 1300;
      const start = performance.now();

      const updateCount = (time) => {
        const progress = Math.min((time - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        element.textContent = String(Math.round(target * eased));
        if (progress < 1) requestAnimationFrame(updateCount);
      };

      requestAnimationFrame(updateCount);
      countObserver.unobserve(element);
    });
  },
  { threshold: 0.55 }
);

document.querySelectorAll(".framex-count").forEach((element) => {
  countObserver.observe(element);
});

// Cursor glow and background light parallax.
let targetX = window.innerWidth / 2;
let targetY = window.innerHeight / 2;
let glowX = targetX;
let glowY = targetY;

window.addEventListener("mousemove", (event) => {
  targetX = event.clientX;
  targetY = event.clientY;
  cursorGlow.classList.add("is-visible");

  const x = (event.clientX / window.innerWidth - 0.5) * 2;
  const y = (event.clientY / window.innerHeight - 0.5) * 2;
  document.documentElement.style.setProperty("--parallax-x", `${x * 16}px`);
  document.documentElement.style.setProperty("--parallax-y", `${y * 12}px`);
  document.documentElement.style.setProperty("--parallax-neg-x", `${x * -16}px`);
  document.documentElement.style.setProperty("--parallax-neg-y", `${y * -12}px`);

  if (hero && heroMedia && mediaFrame && window.innerWidth > 860) {
    const rect = hero.getBoundingClientRect();
    if (event.clientY >= rect.top && event.clientY <= rect.bottom) {
      heroMedia.style.transform = `translate3d(${x * 12}px, ${y * 8}px, 0)`;
      mediaFrame.style.transform = `rotateX(${y * -3}deg) rotateY(${x * 4}deg)`;
    }
  }

  if (services && window.innerWidth > 760) {
    const rect = services.getBoundingClientRect();
    if (event.clientY >= rect.top && event.clientY <= rect.bottom) {
      services.style.setProperty("--service-parallax-x", `${x * 8}px`);
      services.style.setProperty("--service-parallax-y", `${y * 6}px`);
    }
  }
}, { passive: true });

if (services) {
  services.addEventListener("mouseleave", () => {
    services.style.setProperty("--service-parallax-x", "0px");
    services.style.setProperty("--service-parallax-y", "0px");
  });
}

if (hero && heroMedia && mediaFrame) {
  hero.addEventListener("mouseleave", () => {
    heroMedia.style.transform = "";
    mediaFrame.style.transform = "";
  });
}

const animateCursor = () => {
  glowX += (targetX - glowX) * 0.18;
  glowY += (targetY - glowY) * 0.18;
  cursorGlow.style.transform = `translate(${glowX}px, ${glowY}px) translate(-50%, -50%)`;
  requestAnimationFrame(animateCursor);
};

animateCursor();

document.querySelectorAll("a, button, .tilt-card, input, select").forEach((element) => {
  element.addEventListener("mouseenter", () => cursorGlow.classList.add("is-hovering"));
  element.addEventListener("mouseleave", () => cursorGlow.classList.remove("is-hovering"));
});

// Magnetic hover and premium 3D card tilt.
document.querySelectorAll(".magnetic").forEach((element) => {
  element.addEventListener("mousemove", (event) => {
    const rect = element.getBoundingClientRect();
    const x = event.clientX - rect.left - rect.width / 2;
    const y = event.clientY - rect.top - rect.height / 2;
    element.style.transform = `translate3d(${x * 0.14}px, ${y * 0.2}px, 0)`;
  });

  element.addEventListener("mouseleave", () => {
    element.style.transform = "";
  });
});

document.querySelectorAll(".tilt-card").forEach((card) => {
  card.addEventListener("mousemove", (event) => {
    const rect = card.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const rotateY = ((x / rect.width) - 0.5) * 11;
    const rotateX = ((y / rect.height) - 0.5) * -11;

    card.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-8px)`;
    card.style.setProperty("--mx", `${(x / rect.width) * 100}%`);
    card.style.setProperty("--my", `${(y / rect.height) * 100}%`);
  });

  card.addEventListener("mouseleave", () => {
    card.style.transform = "";
    card.style.setProperty("--mx", "50%");
    card.style.setProperty("--my", "14%");
  });
});

document.querySelector(".contact-form").addEventListener("submit", (event) => {
  event.preventDefault();
});
