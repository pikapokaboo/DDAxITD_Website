// Plants page: the web version of the in-game Archive.

import { PLANTS, PLANT_ORDER, STORE_URL, esc, pic } from "./data.js";

const ROWS = [
  ["Origin", "origin"],
  ["Type", "type"],
  ["Difficulty", "difficulty"],
  ["Pot size", "potSize"],
  ["Growth time", "growthTime"],
  ["Watering", "watering"],
  ["Temperature", "temperature"],
  ["Sunlight", "sunlight"],
  ["Pests", "pests"],
  ["Used for", "usedFor"],
];

document.getElementById("plant-list").innerHTML = PLANT_ORDER.map((name) => {
  const p = PLANTS[name];
  const key = name.toLowerCase();
  return `
    <article class="plant-card" id="${key}">
      <div class="plant-card-head">
        ${pic(`images/plant-${key}.png`, p.emoji, name, "icon-xl")}
        <div>
          <h2>${name}</h2>
          <p class="scientific">${esc(p.scientific)}</p>
          <p class="tagline">“${esc(p.tagline)}”</p>
        </div>
      </div>
      <p>${esc(p.description)}</p>
      <dl class="facts">
        ${ROWS.map(([label, field]) => `<div><dt>${label}</dt><dd>${esc(p[field])}</dd></div>`).join("")}
      </dl>
      ${pic(`images/archive-${key}.png`, "", `${name} Archive page from the game`, "archive-img")}
      ${STORE_URL ? `<a class="btn" href="${esc(STORE_URL)}" target="_blank" rel="noopener">🛒 Buy the seeds</a>` : ""}
    </article>`;
}).join("");

// The cards are built after load, so jump to #chili etc. by hand.
if (location.hash) document.querySelector(location.hash)?.scrollIntoView();
