// Renders one player's account: wallet, Archive, garden, records, unlocked plants.
// Used by My Garden (your own data) and the Admin dashboard (any player).

import {
  PLANTS, PLANT_ORDER, SPECIES_BY_INDEX, MAX_COINS, MAX_POTS,
  esc, num, formatDate, asList, archiveCount, plantIcon, qualityBadge, pic,
} from "./data.js";

function bar(fraction, cls = "") {
  const pct = Math.round(Math.min(1, Math.max(0, fraction || 0)) * 100);
  return `<div class="bar ${cls}" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><span style="width:${pct}%"></span></div>`;
}

function stat(label, value, extra = "") {
  return `<div class="stat"><span class="stat-label">${label}</span><span class="stat-value">${value}</span>${extra}</div>`;
}

function walletSection(u) {
  const coins = u.coins || 0;
  const pots = u.pots || 0;
  return `
    <section class="panel">
      <h2>Wallet</h2>
      <div class="stats">
        ${stat("🪙 Coins", `${num(coins)} <small>/ ${num(MAX_COINS)}</small>`, bar(coins / MAX_COINS, "bar-gold"))}
        ${stat("💰 Total earned", num(u.totalCoinsEarned))}
        ${stat("🧪 Fertiliser", num(u.fertiliser))}
        ${stat("🪴 Pots", `${pots} <small>/ ${MAX_POTS}</small>`, bar(pots / MAX_POTS))}
        ${stat("🔥 Daily streak", `${num(u.dailyStreak)} day${u.dailyStreak === 1 ? "" : "s"}`)}
      </div>
    </section>`;
}

function archiveSection(u) {
  const count = archiveCount(u);
  const done = (u.archiveCompletedAtUnixMs || 0) > 0;
  return `
    <section class="panel">
      <div class="panel-head">
        <h2>Archive ${count}/3</h2>
        ${done ? `<span class="pill pill-gold">🏆 Completed on ${formatDate(u.archiveCompletedAtUnixMs)}</span>` : ""}
      </div>
      ${bar(count / 3, "bar-big")}
      <div class="archive-grid">
        ${PLANT_ORDER.map((s) => {
          const grown = u.fullyGrown?.[s] || 0;
          return `
            <div class="archive-card ${grown > 0 ? "unlocked" : "locked"}">
              ${plantIcon(s, "icon-lg")}
              <strong>${s}</strong>
              <span>${grown > 0 ? `Unlocked · grown ${grown}×` : "🔒 Locked"}</span>
            </div>`;
        }).join("")}
      </div>
    </section>`;
}

function stageLabel(stage) {
  if (stage >= 3) return "Stage 3/3 · Ready to harvest";
  return `Stage ${stage || 1}/3`;
}

function gardenSection(u, garden) {
  const plants = asList(garden?.plants);
  const emptyPots = Math.max(0, (u.pots || 0) - plants.length);
  const cards = plants.map((p) => {
    const name = p.speciesName || SPECIES_BY_INDEX[p.species] || "Plant";
    const water = p.waterReserve || 0;
    const fertilised = (p.fertiliserReserve || 0) > 0;
    if (p.isDead) {
      return `
        <div class="pot-card dead">
          ${plantIcon(name, "icon-lg")}
          <strong>${esc(name)}</strong>
          <span class="pill pill-dead">💀 Dead</span>
          <span class="muted">${p.ranOutOfWater ? "Ran out of water" : "Not cared for"}</span>
        </div>`;
    }
    return `
      <div class="pot-card ${p.stage >= 3 ? "ready" : ""}">
        ${plantIcon(name, "icon-lg")}
        <strong>${esc(name)}</strong>
        <span>${stageLabel(p.stage)}</span>
        <span class="muted">Day ${Math.floor(p.daysIntoStage || 0) + 1} of this stage</span>
        <div class="water">
          <span>💧 Water ${Math.round(water * 100)}%</span>
          ${bar(water, water < 0.25 ? "bar-low" : "bar-water")}
        </div>
        <span class="pill ${fertilised ? "pill-green" : "pill-plain"}">${fertilised ? "🧪 Fertilised" : "Not fertilised"}</span>
        ${p.ranOutOfWater ? `<span class="muted warn">⚠️ Dried out once</span>` : ""}
      </div>`;
  });
  for (let i = 0; i < emptyPots; i++) {
    cards.push(`<div class="pot-card empty">🪴<span class="muted">Empty pot</span></div>`);
  }
  return `
    <section class="panel">
      <div class="panel-head">
        <h2>Garden now</h2>
        ${garden?.savedAtUnixMs ? `<span class="muted">Saved ${formatDate(garden.savedAtUnixMs)} ${new Date(garden.savedAtUnixMs).toLocaleTimeString()}</span>` : ""}
      </div>
      ${cards.length ? `<div class="pot-grid">${cards.join("")}</div>` : `<p class="muted">Nothing planted yet. Plant a seed in the game and it will appear here.</p>`}
    </section>`;
}

function harvestDetails(h) {
  return `
    ${qualityBadge(h.quality)}
    <span>Size ×${Number(h.sizeMultiplier).toFixed(2)}</span>
    <span>${num(h.yield)} items · ${num(Math.round(h.weightGrams || 0))} g</span>
    <span>🪙 ${num(h.sellValue)}</span>
    <span class="muted">${formatDate(h.harvestedAtUnixMs)}</span>
    ${h.carefulCareBonus ? `<span class="pill pill-green" title="Never ran out of water">💧 Careful care</span>` : ""}
    ${h.pityBonus ? `<span class="pill pill-plain" title="Guaranteed Great+ after 7 low harvests">🍀 Pity bonus</span>` : ""}`;
}

function recordsSection(u) {
  const big = u.biggestHarvest;
  const hasBig = big && big.sizeMultiplier > 0;
  return `
    <section class="panel">
      <h2>Records</h2>
      <div class="record-big">
        <h3>Biggest harvest</h3>
        ${hasBig
          ? `<div class="harvest">${plantIcon(big.species, "icon-md")}<strong>${esc(big.species)}</strong>${harvestDetails(big)}</div>`
          : `<p class="muted">No harvest yet.</p>`}
      </div>
      <div class="table-wrap">
        <table class="table">
          <thead>
            <tr><th>Plant</th><th>Best quality</th><th>Size</th><th>Coins</th><th>Grown</th><th>Lost</th></tr>
          </thead>
          <tbody>
            ${PLANT_ORDER.map((s) => {
              const pb = u.personalBests?.[s];
              const has = pb && pb.sizeMultiplier > 0;
              return `
                <tr>
                  <td><span class="cell-plant">${plantIcon(s, "icon-sm")} ${s}</span></td>
                  <td>${has ? qualityBadge(pb.quality) : "—"}</td>
                  <td>${has ? "×" + Number(pb.sizeMultiplier).toFixed(2) : "—"}</td>
                  <td>${has ? num(pb.sellValue) : "—"}</td>
                  <td>${num(u.fullyGrown?.[s])}</td>
                  <td>${num(u.plantsKilledBySpecies?.[s])}</td>
                </tr>`;
            }).join("")}
          </tbody>
        </table>
      </div>
    </section>`;
}

function unlockedSection(u) {
  return `
    <section class="panel">
      <h2>Seed packets</h2>
      <div class="packet-row">
        ${PLANT_ORDER.map((s) => {
          const unlocked = !!u.unlockedSeeds?.[s];
          const seeds = u.seeds?.[s] || 0;
          const free = !!u.freeSeeds?.[s];
          return `
            <div class="packet ${unlocked ? "unlocked" : "locked"}">
              ${pic(`images/packet-${s.toLowerCase()}.png`, PLANTS[s].emoji, `${s} seed packet`, "packet-img")}
              <strong>${s}</strong>
              <span>${unlocked ? "✅ Scanned" : "🔒 Not scanned yet"}</span>
              ${unlocked ? `<span class="muted">${seeds} seed${seeds === 1 ? "" : "s"} waiting${free ? " · free seed in shop" : ""}</span>` : ""}
            </div>`;
        }).join("")}
      </div>
    </section>`;
}

/** Full player view as an HTML string. */
export function renderPlayer(user, garden) {
  const u = user || {};
  return `
    <div class="player-view">
      ${walletSection(u)}
      ${archiveSection(u)}
      ${gardenSection(u, garden)}
      ${recordsSection(u)}
      ${unlockedSection(u)}
    </div>`;
}
