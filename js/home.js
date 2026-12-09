// Home page: seed packets, demo video, quality chances and live counters.

import { db, ref, onValue } from "./firebase.js";
import { onSession } from "./session.js";
import {
  PLANTS, PLANT_ORDER, QUALITIES, YOUTUBE_VIDEO_ID,
  pic, num, archiveCount, applyExternalLinks,
} from "./data.js";

// ---- Static parts -----------------------------------------------------------

applyExternalLinks();

document.getElementById("packets").innerHTML = PLANT_ORDER.map((s) => `
  <a class="packet packet-link" href="plants.html#${s.toLowerCase()}">
    ${pic(`images/packet-${s.toLowerCase()}.png`, PLANTS[s].emoji, `${s} seed packet`, "packet-img")}
    <strong>${s}</strong>
    <span class="muted">${PLANTS[s].tagline}</span>
  </a>`).join("");

const video = document.getElementById("video");
if (YOUTUBE_VIDEO_ID) {
  video.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(YOUTUBE_VIDEO_ID)}"
    title="Planterra demo video" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`;
}

document.getElementById("qualities").innerHTML = Object.entries(QUALITIES).map(([name, q]) => `
  <div class="quality-row">
    <span class="quality q-${name.toLowerCase()}">${name}</span>
    <div class="bar"><span style="width:${q.chance}%"></span></div>
    <span class="quality-chance">${q.chance}%</span>
    <span class="muted">×${q.mult} coins</span>
  </div>`).join("");

// ---- Live counters ------------------------------------------------------------
// These read every player, which the current database rules only allow for admins.
// If the read is refused, the section stays hidden.

const statsSection = document.getElementById("live-stats");
let unsubs = [];

onSession(() => {
  unsubs.forEach((u) => u());
  unsubs = [];
  statsSection.hidden = true;

  let users = null;
  let admins = {};
  const render = () => {
    if (!users) return;
    const players = Object.entries(users).filter(([uid]) => !admins[uid]).map(([, u]) => u);
    const grown = players.reduce(
      (sum, u) => sum + PLANT_ORDER.reduce((s, p) => s + (u.fullyGrown?.[p] || 0), 0), 0);
    const archives = players.filter((u) => (u.archiveCompletedAtUnixMs || 0) > 0 || archiveCount(u) === 3).length;
    document.getElementById("stat-players").textContent = num(players.length);
    document.getElementById("stat-grown").textContent = num(grown);
    document.getElementById("stat-archives").textContent = num(archives);
    statsSection.hidden = false;
  };

  unsubs.push(onValue(ref(db, "admins"), (s) => { admins = s.val() || {}; render(); }, () => {}));
  unsubs.push(onValue(ref(db, "users"), (s) => { users = s.val() || {}; render(); },
    () => { statsSection.hidden = true; }));
});
