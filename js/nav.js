// Top navigation bar and footer, shared by every page.
// Each page sets <body data-page="..."> so the current link is highlighted.

import { auth, signOut } from "./firebase.js";
import { onSession } from "./session.js";
import { esc, displayName, pic } from "./data.js";

const LINKS = [
  { href: "index.html", label: "Home", page: "home" },
  { href: "plants.html", label: "Plants", page: "plants" },
  { href: "leaderboards.html", label: "Leaderboards", page: "leaderboards" },
  { href: "garden.html", label: "My Garden", page: "garden" },
  { href: "admin.html", label: "Admin", page: "admin", adminOnly: true },
];

const current = document.body.dataset.page;
const header = document.getElementById("site-header");

// The page you're on is plain text, not a link back to itself.
const brandInner = `${pic("images/logo.png", "🌱", "", "brand-logo")}<span>Planterra</span>`;

header.innerHTML = `
  <nav class="nav" aria-label="Main">
    ${current === "home"
      ? `<span class="brand">${brandInner}</span>`
      : `<a class="brand" href="index.html">${brandInner}</a>`}
    <button class="nav-toggle" aria-expanded="false" aria-controls="nav-links" aria-label="Menu">☰</button>
    <ul class="nav-links" id="nav-links">
      ${LINKS.map((l) => `
        <li ${l.adminOnly ? 'class="admin-only" hidden' : ""}>
          ${l.page === current
            ? `<span class="nav-current" aria-current="page">${l.label}</span>`
            : `<a href="${l.href}">${l.label}</a>`}
        </li>`).join("")}
      <li class="nav-auth"></li>
    </ul>
  </nav>`;

const toggle = header.querySelector(".nav-toggle");
const links = header.querySelector(".nav-links");
toggle.addEventListener("click", () => {
  const open = links.classList.toggle("open");
  toggle.setAttribute("aria-expanded", String(open));
});

const authSlot = header.querySelector(".nav-auth");
const adminLink = header.querySelector(".admin-only");

onSession(({ user, isAdmin }) => {
  adminLink.hidden = !isAdmin;
  if (user) {
    authSlot.innerHTML = `
      <span class="nav-user" title="${esc(user.email)}">${esc(displayName(user.email, user.uid))}</span>
      <button class="btn btn-small" type="button" id="logout-btn">Log out</button>`;
    authSlot.querySelector("#logout-btn").addEventListener("click", async () => {
      await signOut(auth);
      location.href = "index.html";
    });
  } else {
    authSlot.innerHTML = current === "login" ? "" : `<a class="btn btn-small" href="login.html">Log in</a>`;
  }
});

const footer = document.getElementById("site-footer");
if (footer) {
  footer.innerHTML = `
    <p><strong>Planterra</strong> · Grow it in AR. Grow it for real.</p>
    <p class="muted">A DDA × ITD project. Live data from the Planterra game.</p>`;
}
