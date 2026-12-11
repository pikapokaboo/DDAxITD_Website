// Static game facts and small helpers shared by the pages.

// ---- Links to fill in ------------------------------------------------------
// Leave a link as "" until you have it: its buttons stay hidden instead of
// pointing nowhere.
export const STORE_URL = "";          // The seed store's page ("Buy the seeds" buttons)
// The game's APK. When it's ready, put it in the downloads folder and set this to
// "downloads/Plantera.apk" (or paste a link to it). Until then the download
// buttons show "Coming soon".
export const GAME_DOWNLOAD_URL = "downloads/Plantera.apk";

// ---- Update banner ----------------------------------------------------------
// When you upload a new APK, change GAME_VERSION and write what's new in
// UPDATE_NOTE. Every visitor then sees a banner at the top of every page until
// they close it. It comes back the next time GAME_VERSION changes.
// Set UPDATE_NOTE to "" to hide the banner.
export const GAME_VERSION = "1.1";
export const UPDATE_NOTE = "A new version of Plantera is out! Download it to get the latest fixes.";

export const YOUTUBE_VIDEO_ID = "";   // e.g. "abc123XYZ" from https://youtu.be/abc123XYZ

/**
 * Fill in every [data-store-link] and [data-download-link] on the page.
 * With no URL set, the link becomes a greyed-out "Coming soon" button
 * (data-soon), is replaced by its data-fallback text, or is removed.
 */
export function applyExternalLinks(root = document) {
  const links = [["data-store-link", STORE_URL], ["data-download-link", GAME_DOWNLOAD_URL]];
  for (const [attr, url] of links) {
    root.querySelectorAll(`[${attr}]`).forEach((a) => {
      if (url && /\.apk($|\?)/i.test(url)) {
        // ?v= makes browsers fetch the new APK instead of a cached old one.
        a.href = `${url}${url.includes("?") ? "&" : "?"}v=${encodeURIComponent(GAME_VERSION)}`;
        a.setAttribute("download", "");   // download the APK file
      } else if (url) {
        a.href = url;
        a.target = "_blank";
        a.rel = "noopener";
      } else if ("soon" in a.dataset) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `${a.className} btn-soon`;
        btn.disabled = true;
        btn.innerHTML = `${a.innerHTML} <small>· Coming soon</small>`;
        a.replaceWith(btn);
      } else if (a.dataset.fallback) {
        const span = document.createElement("span");
        span.className = "muted";
        span.textContent = a.dataset.fallback;
        a.replaceWith(span);
      } else {
        a.remove();
      }
    });
  }
}

// ---- Game constants ---------------------------------------------------------
export const MAX_COINS = 9999;
export const MAX_POTS = 5;

// Order of the species enum in the game: gardens/{uid}/plants[].species
export const SPECIES_BY_INDEX = ["Banana", "Cactus", "Chili"];

// Order the website shows plants in.
export const PLANT_ORDER = ["Chili", "Banana", "Cactus"];

export const PLANTS = {
  Chili: {
    emoji: "🌶️",
    scientific: "Capsicum annuum",
    tagline: "Small plant, big heat",
    origin: "Mexico and Central America",
    type: "Bushy fruiting plant",
    difficulty: "Easy",
    potSize: "20–30 cm",
    growthTime: "3–5 months",
    watering: "Every 1–2 days, or when the soil feels dry",
    temperature: "20–30°C",
    sunlight: "6–8 h direct",
    pests: "Aphids, whiteflies, spider mites",
    usedFor: "The pods, eaten fresh, dried or ground",
    description:
      "Chili plants make their fruit hot with capsaicin, which mammals feel as burning. Heat is measured in Scoville Heat Units. The fruits start green and turn red, orange or yellow as they ripen.",
  },
  Banana: {
    emoji: "🍌",
    scientific: "Musa acuminata",
    tagline: "The giant herb that thinks it is a tree",
    origin: "Southeast Asia and Papua New Guinea",
    type: "Giant herb",
    difficulty: "Medium",
    potSize: "60–90 cm, later moved to the ground",
    growthTime: "9–18 months",
    watering: "Keep the soil moist but not waterlogged",
    temperature: "26–30°C",
    sunlight: "6–8 h direct",
    pests: "Banana weevils, aphids, spider mites",
    usedFor: "The fruit; the leaves are used as plates and wrappers",
    description:
      "Banana plants look like trees but are giant herbs. The \"trunk\" is a pseudostem of tightly rolled leaf stalks. Each stem fruits once, then suckers grow from the base to replace it.",
  },
  Cactus: {
    emoji: "🌵",
    scientific: "Cactaceae (cactus family)",
    tagline: "A water tank with spines",
    origin: "North and South America",
    type: "Succulent",
    difficulty: "Easy",
    potSize: "10–20 cm wide, with drainage holes",
    growthTime: "Months to years",
    watering: "Only when the soil has completely dried out",
    temperature: "20–30°C",
    sunlight: "4–6 h indirect",
    pests: "Mealybugs, spider mites, scale insects",
    usedFor: "Prickly pear fruit and pads are eaten in many countries",
    description:
      "Cacti store water in thick stems. Their spines are changed leaves that lose less water, shade the stem and keep animals away. Many only open their breathing pores at night, to save water.",
  },
};

export const QUALITIES = {
  Common: { chance: 60, mult: 1 },
  Good: { chance: 25, mult: 1.5 },
  Great: { chance: 10, mult: 2.5 },
  Perfect: { chance: 4, mult: 5 },
  Golden: { chance: 1, mult: 10 },
};

// ---- Helpers ---------------------------------------------------------------

/** Escape text before putting it into HTML. */
export function esc(value) {
  return String(value ?? "").replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[c]);
}

/** Public display name: the part of the email before "@", or a short UID. */
export function displayName(email, uid = "") {
  if (email && email.includes("@")) return email.split("@")[0];
  return uid ? uid.slice(0, 6) + "…" : "Player";
}

export function formatDate(ms) {
  if (!ms) return "—";
  return new Date(ms).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
}

export function formatDateTime(ms) {
  if (!ms) return "—";
  return new Date(ms).toLocaleString(undefined, {
    day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit",
  });
}

export function timeAgo(ms) {
  if (!ms) return "never";
  const s = Math.max(0, Math.round((Date.now() - ms) / 1000));
  if (s < 45) return "just now";
  const m = Math.round(s / 60);
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} h ago`;
  const d = Math.round(h / 24);
  if (d < 30) return `${d} day${d === 1 ? "" : "s"} ago`;
  return formatDate(ms);
}

export function num(n) {
  return Number(n || 0).toLocaleString();
}

/** Firebase may store arrays as objects; turn either into a plain list. */
export function asList(value) {
  if (!value) return [];
  return (Array.isArray(value) ? value : Object.values(value)).filter(Boolean);
}

/** How many of the three Archive pages a player has unlocked. */
export function archiveCount(user) {
  return PLANT_ORDER.filter((s) => (user?.fullyGrown?.[s] || 0) > 0).length;
}

/**
 * An image with an emoji fallback. If the file is missing, the emoji shows instead,
 * so the site works before the game's images are added to /images.
 */
export function pic(src, emoji, alt, cls = "") {
  return `<span class="pic ${cls}"><img src="${esc(src)}" alt="${esc(alt)}" loading="lazy" onerror="this.parentNode.classList.add('no-img');this.remove()"><span class="pic-emoji" aria-hidden="true">${emoji}</span></span>`;
}

/** Plant icon: an emoji (there are no plant icon images). */
export function plantIcon(species, cls = "") {
  return `<span class="pic no-img ${cls}" role="img" aria-label="${esc(species)}"><span class="pic-emoji">${PLANTS[species]?.emoji || "🌱"}</span></span>`;
}

export function qualityBadge(quality) {
  const q = QUALITIES[quality] ? quality : "Common";
  return `<span class="quality q-${q.toLowerCase()}">${esc(quality || "—")}</span>`;
}
