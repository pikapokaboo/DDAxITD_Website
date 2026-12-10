// Leaderboards, live with onValue on indexed queries.
// Any logged-in player can see the boards: the database rules allow these three
// top-20 queries on users (and reading admins, to leave admin accounts out).
// Logged-out visitors see a notice asking them to log in.

import {
  db, ref, onValue, query, orderByChild, limitToLast, limitToFirst, startAt,
} from "./firebase.js";
import { onSession } from "./session.js";
import { esc, num, displayName, formatDate, plantIcon, qualityBadge } from "./data.js";

const TOP = 10;
const EXTRA = 10; // fetch a few more in case some of the top accounts are admins

const boardsEl = document.getElementById("boards");
const notice = document.getElementById("lb-notice");

const BOARDS = {
  biggest: {
    el: document.getElementById("board-biggest"),
    query: () => query(ref(db, "users"), orderByChild("biggestHarvest/sizeMultiplier"), limitToLast(TOP + EXTRA)),
    keep: (u) => (u.biggestHarvest?.sizeMultiplier || 0) > 0,
    sort: (a, b) => b.u.biggestHarvest.sizeMultiplier - a.u.biggestHarvest.sizeMultiplier,
    cells: (u) => {
      const h = u.biggestHarvest;
      return `
        <span class="cell-plant">${plantIcon(h.species, "icon-sm")} ${esc(h.species)}</span>
        ${qualityBadge(h.quality)}
        <strong class="lb-score">×${Number(h.sizeMultiplier).toFixed(2)}</strong>
        <span class="muted">${formatDate(h.harvestedAtUnixMs)}</span>`;
    },
  },
  coins: {
    el: document.getElementById("board-coins"),
    query: () => query(ref(db, "users"), orderByChild("totalCoinsEarned"), limitToLast(TOP + EXTRA)),
    keep: (u) => (u.totalCoinsEarned || 0) > 0,
    sort: (a, b) => b.u.totalCoinsEarned - a.u.totalCoinsEarned,
    cells: (u) => `<strong class="lb-score">🪙 ${num(u.totalCoinsEarned)}</strong>`,
  },
  archive: {
    el: document.getElementById("board-archive"),
    query: () => query(ref(db, "users"), orderByChild("archiveCompletedAtUnixMs"), startAt(1), limitToFirst(TOP + EXTRA)),
    keep: (u) => (u.archiveCompletedAtUnixMs || 0) > 0,
    sort: (a, b) => a.u.archiveCompletedAtUnixMs - b.u.archiveCompletedAtUnixMs,
    cells: (u) => `<strong class="lb-score">🏆 ${formatDate(u.archiveCompletedAtUnixMs)}</strong>`,
  },
};

const MEDALS = ["🥇", "🥈", "🥉"];
let unsubs = [];
let admins = {};
let me = null;
const rows = { biggest: null, coins: null, archive: null };

function renderBoard(key) {
  const b = BOARDS[key];
  const list = rows[key];
  if (!list) return;
  const top = list.filter(({ uid, u }) => !admins[uid] && b.keep(u)).sort(b.sort).slice(0, TOP);
  if (!top.length) {
    b.el.innerHTML = `<p class="muted">Nobody yet. Be the first!</p>`;
    return;
  }
  b.el.innerHTML = `<ol class="lb-list">${top.map(({ uid, u }, i) => `
    <li class="lb-row ${uid === me ? "me" : ""}">
      <span class="lb-rank">${MEDALS[i] || i + 1}</span>
      <span class="lb-name">${esc(displayName(u.email, uid))}${uid === me ? ' <span class="pill pill-green">You</span>' : ""}</span>
      <span class="lb-cells">${b.cells(u)}</span>
    </li>`).join("")}</ol>`;
}

function showNotice(user) {
  boardsEl.hidden = true;
  notice.hidden = false;
  notice.innerHTML = user
    ? `<p class="big-emoji">😕</p><h2>Couldn't load the leaderboards</h2>
       <p>Something went wrong reaching the game's database. Try again in a moment.</p>
       <a class="btn" href="garden.html">See my garden</a>`
    : `<p class="big-emoji">🏆</p><h2>Log in to see the leaderboards</h2>
       <p>Log in with your Planterra game account to see the top growers and where you rank.</p>
       <a class="btn" href="login.html">Log in</a>`;
}

onSession(({ user }) => {
  unsubs.forEach((u) => u());
  unsubs = [];
  me = user?.uid || null;
  if (!user) { showNotice(null); return; }
  boardsEl.hidden = false;
  notice.hidden = true;
  for (const key of Object.keys(BOARDS)) {
    rows[key] = null;
    BOARDS[key].el.innerHTML = `<p class="loading">Loading…</p>`;
  }

  unsubs.push(onValue(ref(db, "admins"),
    (s) => { admins = s.val() || {}; Object.keys(BOARDS).forEach(renderBoard); },
    () => { admins = {}; }));

  for (const key of Object.keys(BOARDS)) {
    unsubs.push(onValue(BOARDS[key].query(), (snapshot) => {
      const list = [];
      snapshot.forEach((child) => { list.push({ uid: child.key, u: child.val() || {} }); });
      rows[key] = list;
      renderBoard(key);
    }, () => showNotice(user)));
  }
});
