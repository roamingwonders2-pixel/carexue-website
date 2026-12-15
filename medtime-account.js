// Shared sign-in for the MedTime pages on this website (Premium and Delete
// account). Uses the same Firebase project as the MedTime app, so people
// sign in with their MedTime email and password. These config values are
// public identifiers, not secrets: access is controlled by Firebase rules.
import { initializeApp } from 'https://www.gstatic.com/firebasejs/12.17.1/firebase-app.js';
import {
  getAuth, setPersistence, browserSessionPersistence, signInWithEmailAndPassword,
  sendPasswordResetEmail, signOut, onAuthStateChanged,
} from 'https://www.gstatic.com/firebasejs/12.17.1/firebase-auth.js';
import { getFirestore, doc, onSnapshot } from 'https://www.gstatic.com/firebasejs/12.17.1/firebase-firestore.js';
import { getFunctions, httpsCallable } from 'https://www.gstatic.com/firebasejs/12.17.1/firebase-functions.js';

const app = initializeApp({
  "apiKey": "AIzaSyAiIgCqZxixDgsNNjGpFurj5RT5bXDyP7w",
  "authDomain": "medication-reminder-fab85.firebaseapp.com",
  "projectId": "medication-reminder-fab85",
  "storageBucket": "medication-reminder-fab85.firebasestorage.app",
  "messagingSenderId": "761479058185",
  "appId": "1:761479058185:web:83af077a2db1395222f9d8"
});
export const auth = getAuth(app);
export const db = getFirestore(app);
const functions = getFunctions(app, 'us-central1');

// Stay signed in only until the browser tab is closed (safer on shared computers).
await setPersistence(auth, browserSessionPersistence);

export { onAuthStateChanged, doc, onSnapshot };
export const call = (name, data) => httpsCallable(functions, name)(data).then((r) => r.data);
export const signIn = (email, password) => signInWithEmailAndPassword(auth, email.trim(), password);
export const resetPassword = (email) => sendPasswordResetEmail(auth, email.trim());
export const signOutNow = () => signOut(auth);

// Plain-English messages for the errors people actually hit.
export function friendlyError(err) {
  const code = (err && err.code) || '';
  if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found' || code === 'auth/invalid-email')
    return 'That email and password don\u2019t match a MedTime account.';
  if (code === 'auth/too-many-requests') return 'Too many tries. Please wait a few minutes and try again.';
  if (code === 'auth/network-request-failed') return 'No internet connection. Please check it and try again.';
  if (code === 'functions/failed-precondition') return err.message || 'This isn\u2019t available yet. Please try again later.';
  if (code === 'functions/not-found') return err.message || 'We couldn\u2019t find your MedTime account. Please create one in the app first.';
  if (code === 'functions/permission-denied') return err.message || 'This account can\u2019t do that here. Please contact us.';
  return (err && err.message) || 'Something went wrong. Please try again.';
}

export function setupSignIn(form, msgEl) {
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = form.querySelector('button[type=submit]');
    msgEl.textContent = '';
    btn.disabled = true;
    try {
      await signIn(form.email.value, form.password.value);
      form.password.value = '';
    } catch (err) {
      msgEl.textContent = friendlyError(err);
    } finally {
      btn.disabled = false;
    }
  });
  form.querySelector('[data-forgot]').addEventListener('click', async () => {
    msgEl.textContent = '';
    if (!form.email.value.trim()) { msgEl.textContent = 'Type your email first, then tap \u201cForgot password?\u201d.'; return; }
    try {
      await resetPassword(form.email.value);
      msgEl.textContent = 'If that email has a MedTime account, a link to reset the password is on its way.';
    } catch (err) {
      msgEl.textContent = friendlyError(err);
    }
  });
}
