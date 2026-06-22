import { initializeApp, getApps } from "firebase/app";
import { getFirestore, initializeFirestore, type Firestore } from "firebase/firestore";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyDODiUwt10RYUOK1O2kWYz1AUxNs_fQ72c",
  authDomain: "hr-portal-59f08.firebaseapp.com",
  projectId: "hr-portal-59f08",
  storageBucket: "hr-portal-59f08.firebasestorage.app",
  messagingSenderId: "467774206555",
  appId: "1:467774206555:web:9648ca12a8ca231bdb457e",
  measurementId: "G-9TG08QF78G"
};

// Initialize Firebase (prevent multiple instances)
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];

// Initialize Firestore with ignoreUndefinedProperties so optional/empty fields
// (e.g. job salary, custom-field options, interview feedback scores) are skipped
// instead of throwing "Unsupported field value: undefined".
let db: Firestore;
try {
  db = initializeFirestore(app, { ignoreUndefinedProperties: true });
} catch {
  // Already initialized (e.g. during Fast Refresh) — reuse the existing instance
  db = getFirestore(app);
}
export { db };
export const auth = getAuth(app);
export const storage = getStorage(app);
export const googleProvider = new GoogleAuthProvider();

export default app;
