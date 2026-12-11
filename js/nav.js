// Top navigation bar and footer, shared by every page.
// Each page sets <body data-page="..."> so the current link is highlighted.

import { auth, signOut } from "./firebase.js";
import { onSession } from "./session.js";
import { esc, displayName, pic, applyExternalLinks, GAME_VERSION, UPDATE_NOTE } from "./data.js";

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
const brandInner = `${pic("images/logo.png", "🌱", "", "brand-logo")}<span>Plantera</span>`;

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

// "New update" banner, shown until the visitor closes it for this version.
const DISMISS_KEY = "plantera-update-dismissed";
let dismissed = null;
try { dismissed = localStorage.getItem(DISMISS_KEY); } catch { /* storage blocked */ }
if (UPDATE_NOTE && dismissed !== GAME_VERSION) {
  const banner = document.createElement("div");
  banner.className = "update-banner";
  banner.setAttribute("role", "status");
  banner.innerHTML = `
    <p><strong>🎉 Update v${esc(GAME_VERSION)}</strong> ${esc(UPDATE_NOTE)}</p>
    <a class="btn btn-small" data-download-link>Download</a>
    <button class="update-close" type="button" aria-label="Close">✕</button>`;
  applyExternalLinks(banner);
  banner.querySelector(".update-close").addEventListener("click", () => {
    try { localStorage.setItem(DISMISS_KEY, GAME_VERSION); } catch { /* storage blocked */ }
    banner.remove();
  });
  header.append(banner);
}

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
    <p><strong>Plantera</strong> · Grow it in AR. Grow it for real.</p>
    <p class="muted">A DDA × ITD project. Live data from the Plantera game.</p>`;
}
