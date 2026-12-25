import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// Firebase-ийн тохиргоог .env файлаас уншина (кодонд нууц түлхүүр бичихгүй).
// Create React App зөвхөн REACT_APP_ угтвартай хувьсагчийг уншдаг.
// .env-ийг өөрчилсний дараа `npm start`-ийг дахин ажиллуулна.
const firebaseConfig = {
  apiKey: process.env.REACT_APP_FIREBASE_API_KEY,
  authDomain: process.env.REACT_APP_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.REACT_APP_FIREBASE_PROJECT_ID,
  storageBucket: process.env.REACT_APP_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.REACT_APP_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.REACT_APP_FIREBASE_APP_ID,
};

// .env бөглөөгүй үед getAuth() алдаа шидэж бүх апп унадаг тул шалгана.
export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey && firebaseConfig.authDomain && firebaseConfig.projectId,
);

const app = isFirebaseConfigured ? initializeApp(firebaseConfig) : null;

export const auth = app ? getAuth(app) : null;
// Cloud Firestore — захиалгуудыг хэрэглэгч бүрээр хадгална
export const db = app ? getFirestore(app) : null;

export default app;
