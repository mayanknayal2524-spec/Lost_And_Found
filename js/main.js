const menuToggle = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav-links");

if (menuToggle && navLinks) {
  menuToggle.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
  });
}

document.querySelectorAll("[data-notice]").forEach((element) => {
  element.addEventListener("click", (event) => {
    event.preventDefault();
    showNotice(element.dataset.notice);
  });
});

function showNotice(message) {
  const existing = document.querySelector(".notice");
  if (existing) existing.remove();

  const notice = document.createElement("div");
  notice.className = "notice";
  notice.setAttribute("role", "status");
  notice.textContent = message;
  document.body.appendChild(notice);

  window.setTimeout(() => notice.remove(), 3200);
}
