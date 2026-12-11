// Mobile navigation
const menuToggle = document.getElementById("menuToggle");
const mainNav = document.getElementById("mainNav");

menuToggle.addEventListener("click", () => {
  const isOpen = mainNav.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
});

mainNav.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    mainNav.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
  });
});

// Subtle role text rotation
const roleElement = document.getElementById("typedRole");
const roles = ["Java Full Stack Developer", "Software Developer", "Cloud & DevOps Enthusiast"];
let roleIndex = 0;

setInterval(() => {
  roleElement.classList.add("role-changing");
  setTimeout(() => {
    roleIndex = (roleIndex + 1) % roles.length;
    roleElement.textContent = roles[roleIndex];
    roleElement.classList.remove("role-changing");
  }, 220);
}, 3000);

// Reveal sections as they enter the viewport
const revealElements = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver((entries, currentObserver) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        currentObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  revealElements.forEach((element) => observer.observe(element));
} else {
  revealElements.forEach((element) => element.classList.add("visible"));
}

// Current year in footer
document.getElementById("year").textContent = new Date().getFullYear();

// If the profile image fails to load, use the included neutral fallback.
document.getElementById("profilePhoto").addEventListener("error", (event) => {
  event.currentTarget.src = "assets/images/profile-placeholder.svg";
});

// Glowing comet cursor with a smooth, fading particle trail (desktop only).
const cursorDot = document.querySelector(".mouse-cursor-dot");
const cursorRing = document.querySelector(".mouse-cursor-ring");

if (window.matchMedia("(pointer: fine)").matches && cursorDot && cursorRing) {
  const trailCount = 6;
  const trail = Array.from({ length: trailCount }, (_, index) => {
    const particle = document.createElement("span");
    particle.className = "cursor-trail";
    particle.style.setProperty("--trail-size", `${Math.max(2, 6 - index * 0.6)}px`);
    particle.style.opacity = String(0.72 - index * 0.09);
    document.body.appendChild(particle);
    return { element: particle, x: window.innerWidth / 2, y: window.innerHeight / 2 };
  });

  let mouseX = window.innerWidth / 2;
  let mouseY = window.innerHeight / 2;
  let ringX = mouseX;
  let ringY = mouseY;

  window.addEventListener("mousemove", (event) => {
    mouseX = event.clientX;
    mouseY = event.clientY;
    cursorDot.style.left = `${mouseX}px`;
    cursorDot.style.top = `${mouseY}px`;
    document.body.classList.add("cursor-active");
  }, { passive: true });

  const animateCursor = () => {
    ringX += (mouseX - ringX) * 0.18;
    ringY += (mouseY - ringY) * 0.18;
    cursorRing.style.left = `${ringX}px`;
    cursorRing.style.top = `${ringY}px`;

    let followX = mouseX;
    let followY = mouseY;
    trail.forEach((particle, index) => {
      const previous = index === 0 ? { x: mouseX, y: mouseY } : trail[index - 1];
      particle.x += (previous.x - particle.x) * (0.24 - index * 0.018);
      particle.y += (previous.y - particle.y) * (0.24 - index * 0.018);
      particle.element.style.left = `${particle.x}px`;
      particle.element.style.top = `${particle.y}px`;
    });
    requestAnimationFrame(animateCursor);
  };
  animateCursor();

  document.querySelectorAll("a, button, .certificate-tile").forEach((element) => {
    element.addEventListener("mouseenter", () => document.body.classList.add("cursor-hover"));
    element.addEventListener("mouseleave", () => document.body.classList.remove("cursor-hover"));
  });
}

// Project category filters.
const filterButtons = document.querySelectorAll(".filter-button");
const projectCards = document.querySelectorAll(".project-card[data-category]");
filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const filter = button.dataset.filter;
    filterButtons.forEach((item) => item.classList.toggle("active", item === button));
    projectCards.forEach((card) => {
      const show = filter === "all" || card.dataset.category === filter;
      card.classList.toggle("is-hidden", !show);
    });
  });
});

// Certificate preview modal: show the supplied PDF or image in a large viewer.
const certificateModal = document.getElementById("certificateModal");
const certificateTitle = document.getElementById("certificateModalTitle");
const certificatePreviewContent = document.getElementById("certificatePreviewContent");
const certificateOpenLink = document.getElementById("certificateOpenLink");
const certificateDownloadLink = document.getElementById("certificateDownloadLink");
const closeCertificateModal = () => {
  certificateModal.classList.remove("open");
  certificateModal.setAttribute("aria-hidden", "true");
  certificatePreviewContent.replaceChildren();
  document.body.classList.remove("modal-open");
};
document.querySelectorAll("[data-certificate]").forEach((tile) => {
  tile.addEventListener("click", () => {
    const source = tile.dataset.src;
    const isPdf = tile.dataset.type === "pdf";
    certificateTitle.textContent = tile.dataset.certificate;
    const preview = isPdf ? document.createElement("iframe") : document.createElement("img");
    preview.src = isPdf ? `${source}#toolbar=1&navpanes=0` : source;
    preview.title = `${tile.dataset.certificate} preview`;
    if (!isPdf) preview.alt = `${tile.dataset.certificate} certificate`;
    certificatePreviewContent.replaceChildren(preview);
    certificateOpenLink.href = source;
    certificateDownloadLink.href = source;
    certificateDownloadLink.download = source.split("/").pop();
    certificateModal.classList.add("open");
    certificateModal.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
  });
});
document.querySelector(".modal-close").addEventListener("click", closeCertificateModal);
certificateModal.addEventListener("click", (event) => {
  if (event.target === certificateModal) closeCertificateModal();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeCertificateModal();
});

// Contact form prepares an email in the visitor's default mail application.
document.getElementById("contactForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const name = form.elements.name.value.trim();
  const email = form.elements.email.value.trim();
  const message = form.elements.message.value.trim();
  const subject = encodeURIComponent(`Portfolio contact from ${name}`);
  const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\n${message}`);
  window.location.href = `mailto:duggiralavenkatasurya@gmail.com?subject=${subject}&body=${body}`;
});
