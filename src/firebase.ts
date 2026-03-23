import { initializeApp, FirebaseApp } from 'firebase/app';
import { getAuth, Auth } from 'firebase/auth';
import { getFirestore, Firestore } from 'firebase/firestore';
import { getDatabase, Database } from 'firebase/database';

let app: FirebaseApp | null = null;
let db: Firestore | null = null;
let rtdb: Database | null = null;
let auth: Auth | null = null;

const getFirebaseApp = () => {
  if (!app) {
    const firebaseConfig = {
      apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
      authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
      projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
      storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
      messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
      appId: import.meta.env.VITE_FIREBASE_APP_ID,
      databaseURL: import.meta.env.VITE_FIREBASE_DATABASE_URL,
    };

    // Check if essential config is present
    if (!firebaseConfig.apiKey || !firebaseConfig.projectId) {
      console.warn("Firebase configuration is missing. Please set VITE_FIREBASE_API_KEY and VITE_FIREBASE_PROJECT_ID in the Secrets panel.");
      return null;
    }

    app = initializeApp(firebaseConfig);
  }
  return app;
};

export const getDb = (): Firestore | null => {
  const firebaseApp = getFirebaseApp();
  if (!firebaseApp) return null;
  if (!db) {
    db = getFirestore(firebaseApp, import.meta.env.VITE_FIREBASE_FIRESTORE_DATABASE_ID);
  }
  return db;
};

export const getRtdb = (): Database | null => {
  const firebaseApp = getFirebaseApp();
  if (!firebaseApp) return null;
  if (!rtdb) {
    const url = import.meta.env.VITE_FIREBASE_DATABASE_URL;
    try {
      rtdb = url ? getDatabase(firebaseApp, url) : getDatabase(firebaseApp);
    } catch (error) {
      console.error("Failed to initialize Realtime Database. Ensure VITE_FIREBASE_DATABASE_URL is set correctly.", error);
      return null;
    }
  }
  return rtdb;
};

export const getAuthInstance = (): Auth | null => {
  const firebaseApp = getFirebaseApp();
  if (!firebaseApp) return null;
  if (!auth) {
    auth = getAuth(firebaseApp);
  }
  return auth;
};

