// My Garden: the signed-in player's own account, updating live while they play.

import { db, ref, onValue } from "./firebase.js";
import { onSession } from "./session.js";
import { renderPlayer } from "./garden-view.js";
import { esc, displayName } from "./data.js";

const view = document.getElementById("garden-view");
const title = document.getElementById("garden-title");
const live = document.getElementById("live-indicator");
let unsubs = [];

function flashLive() {
  live.hidden = false;
  live.querySelector(".live-time").textContent = new Date().toLocaleTimeString();
  live.classList.remove("flash");
  void live.offsetWidth; // restart the animation
  live.classList.add("flash");
}

onSession(({ user }) => {
  unsubs.forEach((u) => u());
  unsubs = [];
  live.hidden = true;

  if (!user) {
    title.textContent = "My Garden";
    view.innerHTML = `
      <div class="panel empty-state">
        <p class="big-emoji">🪴</p>
        <h2>Log in to see your garden</h2>
        <p>Use the same email and password as the Planterra game.</p>
        <a class="btn" href="login.html">Log in</a>
      </div>`;
    return;
  }

  title.textContent = `${displayName(user.email, user.uid)}'s garden`;
  view.innerHTML = `<p class="loading">Loading your garden…</p>`;

  let userData;
  let gardenData = null;
  const render = () => {
    if (userData === undefined) return;
    if (userData === null) {
      view.innerHTML = `
        <div class="panel empty-state">
          <p class="big-emoji">🌱</p>
          <h2>No game save yet</h2>
          <p>Open Planterra on your phone and log in as <strong>${esc(user.email)}</strong>. Your garden appears here as soon as the game saves.</p>
        </div>`;
      return;
    }
    view.innerHTML = renderPlayer(userData, gardenData);
    flashLive();
  };
  const fail = (err) => {
    view.innerHTML = `<div class="panel empty-state"><h2>Couldn't load your garden</h2><p class="muted">${esc(err.message)}</p></div>`;
  };

  unsubs.push(onValue(ref(db, `users/${user.uid}`), (s) => { userData = s.val(); render(); }, fail));
  unsubs.push(onValue(ref(db, `gardens/${user.uid}`), (s) => { gardenData = s.val(); render(); }, fail));
});
