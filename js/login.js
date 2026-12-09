// Log in with the same email and password as the game.

import { auth, db, ref, get, signInWithEmailAndPassword, sendPasswordResetEmail } from "./firebase.js";
import { onSession } from "./session.js";
import { applyExternalLinks } from "./data.js";

const form = document.getElementById("login-form");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const message = document.getElementById("login-message");
const submit = form.querySelector("button[type=submit]");

applyExternalLinks();

const ERRORS = {
  "auth/invalid-credential": "Wrong email or password.",
  "auth/wrong-password": "Wrong password.",
  "auth/user-not-found": "There's no account with that email. Sign up in the game first.",
  "auth/invalid-email": "That doesn't look like an email address.",
  "auth/missing-password": "Enter your password.",
  "auth/too-many-requests": "Too many tries. Wait a minute, then try again.",
  "auth/user-disabled": "This account has been turned off.",
  "auth/network-request-failed": "Can't reach the server. Check your internet connection.",
};

function show(text, kind = "error") {
  message.textContent = text;
  message.className = `form-message ${kind}`;
  message.hidden = !text;
}

async function goToHome(user) {
  let isAdmin = false;
  try {
    isAdmin = (await get(ref(db, `admins/${user.uid}`))).val() === true;
  } catch { /* not an admin */ }
  location.href = isAdmin ? "admin.html" : "garden.html";
}

// Already signed in? Skip the form.
let checked = false;
onSession(({ user }) => {
  if (!checked && user) goToHome(user);
  checked = true;
});

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  show("");
  submit.disabled = true;
  submit.textContent = "Logging in…";
  try {
    const { user } = await signInWithEmailAndPassword(auth, emailInput.value.trim(), passwordInput.value);
    await goToHome(user);
  } catch (err) {
    show(ERRORS[err.code] || "Couldn't log in. Please try again.");
    submit.disabled = false;
    submit.textContent = "Log in";
  }
});

document.getElementById("forgot").addEventListener("click", async () => {
  const email = emailInput.value.trim();
  if (!email) {
    show("Type your email above first, then press “Forgot password?” again.");
    emailInput.focus();
    return;
  }
  try {
    await sendPasswordResetEmail(auth, email);
    show(`If ${email} has an account, a reset link is on its way.`, "success");
  } catch (err) {
    show(ERRORS[err.code] || "Couldn't send the reset email.");
  }
});
