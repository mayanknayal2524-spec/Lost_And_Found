
const menuToggle = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav-links");

if (menuToggle && navLinks) {
    menuToggle.addEventListener("click", () => {
        const isOpen = navLinks.classList.toggle("open");
        menuToggle.setAttribute("aria-expanded", String(isOpen));
    });
}

// Login / Logout navigation
const loginLink = document.querySelector(".nav-login");
const token = localStorage.getItem("token");

if (loginLink && token) {
    loginLink.textContent = "Logout";
    loginLink.href = "#";

    loginLink.addEventListener("click", (event) => {
        event.preventDefault();

        localStorage.removeItem("token");
        localStorage.removeItem("user");

        alert("You have been logged out successfully!");

        window.location.href = window.location.pathname.includes("/pages/")
          ? "../index.html"
          : "index.html";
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
