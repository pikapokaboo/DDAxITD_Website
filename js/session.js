// Tracks who is signed in and whether they are an admin (admins/{uid} === true).
// Pages call onSession(fn); fn runs once the login state is known, and again
// whenever it changes (log in / log out).

import { auth, db, ref, get, onAuthStateChanged } from "./firebase.js";

let current = null; // { user, isAdmin } once known
const listeners = [];

onAuthStateChanged(auth, async (user) => {
  let isAdmin = false;
  if (user) {
    try {
      isAdmin = (await get(ref(db, `admins/${user.uid}`))).val() === true;
    } catch {
      isAdmin = false;
    }
  }
  current = { user, isAdmin };
  for (const fn of listeners) fn(current);
});

export function onSession(fn) {
  listeners.push(fn);
  if (current) fn(current);
}
