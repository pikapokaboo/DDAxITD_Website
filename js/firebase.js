// Firebase setup, shared by every page.
// The website uses the same project, accounts and database as the Planterra game.
// This config is not a secret: it only identifies the project. The database rules
// decide who can read what.

import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";
import { getDatabase } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-database.js";

const firebaseConfig = {
  apiKey: "AIzaSyBgnrFBj4mQtLFm8qnYpOYzC3FYH6_9uXk",
  authDomain: "ddaxitd-asg1-b2a58.firebaseapp.com",
  databaseURL: "https://ddaxitd-asg1-b2a58-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "ddaxitd-asg1-b2a58",
  storageBucket: "ddaxitd-asg1-b2a58.firebasestorage.app",
  messagingSenderId: "534915765782",
  appId: "1:534915765782:web:cb97b3fba4ce58e0bc4737",
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getDatabase(app);

// Re-exported so every page imports Firebase from this one file (one SDK version).
export {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  signOut,
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

export {
  ref,
  get,
  onValue,
  query,
  orderByChild,
  limitToLast,
  limitToFirst,
  startAt,
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-database.js";
