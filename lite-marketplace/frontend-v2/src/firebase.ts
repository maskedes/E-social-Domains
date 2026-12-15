import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { getFunctions } from "firebase/functions";

// On localhost the dev server is plain http, but Firebase builds the sign-in
// handler URL with https, which would fail with ERR_SSL_PROTOCOL_ERROR. There we
// keep the classic Firebase auth domain; everywhere else we use our own origin,
// with /__/auth/* proxied to Firebase (see vercel.json) so the redirect result
// survives third-party storage partitioning.
const isLocalhost = ['localhost', '127.0.0.1'].includes(window.location.hostname);

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: isLocalhost ? import.meta.env.VITE_FIREBASE_AUTH_DOMAIN : window.location.host,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID
};
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app, "default");
export const functions = getFunctions(app, import.meta.env.VITE_FUNCTIONS_REGION || "us-central1");
