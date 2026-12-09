// Admin dashboard: every player and garden, live. Read only.

import { db, ref, onValue } from "./firebase.js";
import { onSession } from "./session.js";
import { renderPlayer } from "./garden-view.js";
import {
  PLANT_ORDER, esc, num, timeAgo, formatDateTime, displayName, archiveCount, plantIcon,
} from "./data.js";

const gate = document.getElementById("admin-gate");
const dash = document.getElementById("dashboard");
const totalsEl = document.getElementById("totals");
const speciesEl = document.getElementById("species-table");
const activityEl = document.getElementById("activity");
const tableBody = document.getElementById("player-rows");
const search = document.getElementById("player-search");
const countEl = document.getElementById("player-count");
const dialog = document.getElementById("player-dialog");
const dialogTitle = document.getElementById("dialog-title");
const dialogBody = document.getElementById("dialog-body");
const live = document.getElementById("live-indicator");

let users = {};
let gardens = {};
let admins = {};
let selectedUid = null;
let sort = { key: "lastSaved", dir: -1 };
let unsubs = [];

// ---- Access ---------------------------------------------------------------------

onSession(({ user, isAdmin }) => {
  unsubs.forEach((u) => u());
  unsubs = [];

  if (!user || !isAdmin) {
    dash.hidden = true;
    gate.hidden = false;
    gate.innerHTML = !user
      ? `<p class="big-emoji">🔑</p><h2>Admins only</h2><p>Log in with an admin account to see the dashboard.</p><a class="btn" href="login.html">Log in</a>`
      : `<p class="big-emoji">🚫</p><h2>Admins only</h2><p>This account isn't an admin. Admins are added in the Firebase console.</p><a class="btn" href="garden.html">Go to my garden</a>`;
    return;
  }

  gate.hidden = true;
  dash.hidden = false;
  const fail = (err) => {
    gate.hidden = false;
    gate.innerHTML = `<h2>Couldn't load the data</h2><p class="muted">${esc(err.message)}</p>`;
  };
  unsubs.push(onValue(ref(db, "users"), (s) => { users = s.val() || {}; renderAll(); }, fail));
  unsubs.push(onValue(ref(db, "gardens"), (s) => { gardens = s.val() || {}; renderAll(); }, fail));
  unsubs.push(onValue(ref(db, "admins"), (s) => { admins = s.val() || {}; renderAll(); }, fail));
});

// ---- Rendering ----------------------------------------------------------------

function players() {
  return Object.entries(users).filter(([uid]) => !admins[uid]);
}

function tile(icon, label, value) {
  return `<div class="tile"><span class="tile-icon">${icon}</span><span class="tile-value">${value}</span><span class="tile-label">${label}</span></div>`;
}

function renderTotals() {
  const list = players().map(([, u]) => u);
  const grown = Object.fromEntries(PLANT_ORDER.map((s) => [s, 0]));
  const killed = Object.fromEntries(PLANT_ORDER.map((s) => [s, 0]));
  for (const u of list) {
    for (const s of PLANT_ORDER) {
      grown[s] += u.fullyGrown?.[s] || 0;
      killed[s] += u.plantsKilledBySpecies?.[s] || 0;
    }
  }
  const coins = list.reduce((sum, u) => sum + (u.coins || 0), 0);
  const archives = list.filter((u) => (u.archiveCompletedAtUnixMs || 0) > 0).length;
  const totalGrown = PLANT_ORDER.reduce((s, p) => s + grown[p], 0);
  const popular = totalGrown
    ? PLANT_ORDER.reduce((best, s) => (grown[s] > grown[best] ? s : best), PLANT_ORDER[0])
    : null;

  totalsEl.innerHTML = [
    tile("👥", "Players", num(list.length)),
    tile("🪙", "Coins in circulation", num(coins)),
    tile("🌿", "Plants fully grown", num(totalGrown)),
    tile("💀", "Plants killed", num(PLANT_ORDER.reduce((s, p) => s + killed[p], 0))),
    tile("🏆", "Archives completed", num(archives)),
    tile(popular ? plantIcon(popular, "icon-md") : "❔", "Most popular plant", popular || "—"),
  ].join("");

  speciesEl.innerHTML = `
    <table class="table">
      <thead><tr><th>Plant</th><th>Fully grown</th><th>Killed</th><th>Survival</th></tr></thead>
      <tbody>${PLANT_ORDER.map((s) => {
        const total = grown[s] + killed[s];
        return `<tr>
          <td><span class="cell-plant">${plantIcon(s, "icon-sm")} ${s}</span></td>
          <td>${num(grown[s])}</td><td>${num(killed[s])}</td>
          <td>${total ? Math.round((grown[s] / total) * 100) + "%" : "—"}</td>
        </tr>`;
      }).join("")}</tbody>
    </table>`;
}

function renderActivity() {
  const recent = players()
    .filter(([, u]) => u.lastSavedAtUnixMs)
    .sort((a, b) => b[1].lastSavedAtUnixMs - a[1].lastSavedAtUnixMs)
    .slice(0, 8);
  activityEl.innerHTML = recent.length
    ? recent.map(([uid, u]) => {
        const fresh = Date.now() - u.lastSavedAtUnixMs < 5 * 60 * 1000;
        return `<li><button type="button" class="link-btn" data-uid="${esc(uid)}">
          <span class="dot ${fresh ? "dot-live" : ""}"></span>
          <strong>${esc(displayName(u.email, uid))}</strong>
          <span class="muted">${timeAgo(u.lastSavedAtUnixMs)}</span>
        </button></li>`;
      }).join("")
    : `<li class="muted">No activity yet.</li>`;
}

const SORTERS = {
  name: (u, uid) => (u.email || uid).toLowerCase(),
  coins: (u) => u.coins || 0,
  earned: (u) => u.totalCoinsEarned || 0,
  pots: (u) => u.pots || 0,
  archive: (u) => archiveCount(u),
  lastSaved: (u) => u.lastSavedAtUnixMs || 0,
};

function renderTable() {
  const term = search.value.trim().toLowerCase();
  const get = SORTERS[sort.key];
  const list = Object.entries(users)
    .filter(([uid, u]) => !term || (u.email || "").toLowerCase().includes(term) || uid.toLowerCase().includes(term))
    .sort(([ua, a], [ub, b]) => {
      const x = get(a, ua), y = get(b, ub);
      return (x < y ? -1 : x > y ? 1 : 0) * sort.dir;
    });

  countEl.textContent = `${list.length} account${list.length === 1 ? "" : "s"}`;
  tableBody.innerHTML = list.length
    ? list.map(([uid, u]) => `
      <tr data-uid="${esc(uid)}" tabindex="0">
        <td>${esc(u.email || uid)} ${admins[uid] ? '<span class="pill pill-gold">Admin</span>' : ""}</td>
        <td>${num(u.coins)}</td>
        <td>${num(u.totalCoinsEarned)}</td>
        <td>${num(u.pots)}</td>
        <td>${archiveCount(u)}/3${(u.archiveCompletedAtUnixMs || 0) > 0 ? " 🏆" : ""}</td>
        <td title="${esc(formatDateTime(u.lastSavedAtUnixMs))}">${timeAgo(u.lastSavedAtUnixMs)}</td>
      </tr>`).join("")
    : `<tr><td colspan="6" class="muted">No players match “${esc(search.value)}”.</td></tr>`;

  document.querySelectorAll("#player-table th[data-sort]").forEach((th) => {
    const active = th.dataset.sort === sort.key;
    th.setAttribute("aria-sort", active ? (sort.dir === 1 ? "ascending" : "descending") : "none");
  });
}

function renderDialog() {
  if (!selectedUid) return;
  const u = users[selectedUid];
  dialogTitle.textContent = u?.email || selectedUid;
  dialogBody.innerHTML = u
    ? renderPlayer(u, gardens[selectedUid])
    : `<p class="muted">This account no longer exists.</p>`;
}

function renderAll() {
  renderTotals();
  renderActivity();
  renderTable();
  renderDialog();
  live.hidden = false;
  live.querySelector(".live-time").textContent = new Date().toLocaleTimeString();
  live.classList.remove("flash");
  void live.offsetWidth;
  live.classList.add("flash");
}

// ---- Interaction --------------------------------------------------------------------

search.addEventListener("input", renderTable);

document.querySelectorAll("#player-table th[data-sort]").forEach((th) => {
  th.addEventListener("click", () => {
    const key = th.dataset.sort;
    sort = sort.key === key ? { key, dir: -sort.dir } : { key, dir: key === "name" ? 1 : -1 };
    renderTable();
  });
});

function openPlayer(uid) {
  selectedUid = uid;
  renderDialog();
  dialog.showModal();
}

tableBody.addEventListener("click", (e) => {
  const row = e.target.closest("tr[data-uid]");
  if (row) openPlayer(row.dataset.uid);
});
tableBody.addEventListener("keydown", (e) => {
  const row = e.target.closest("tr[data-uid]");
  if (row && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); openPlayer(row.dataset.uid); }
});
activityEl.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-uid]");
  if (btn) openPlayer(btn.dataset.uid);
});

dialog.addEventListener("close", () => { selectedUid = null; });
document.getElementById("dialog-close").addEventListener("click", () => dialog.close());
dialog.addEventListener("click", (e) => { if (e.target === dialog) dialog.close(); });

// Keep "x min ago" fresh.
setInterval(() => { if (!dash.hidden) { renderActivity(); renderTable(); } }, 30_000);
