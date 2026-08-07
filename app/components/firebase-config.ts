import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// PASTE YOUR CONFIG HERE FROM FIREBASE CONSOLE
const firebaseConfig = {
  apiKey: "AIzaSyBbRU_Z9VP1MK20IbbK0jPf0gTdod1thbU",
  authDomain: "pain-journal-550c0.firebaseapp.com",
  projectId: "pain-journal-550c0",
  storageBucket: "pain-journal-550c0.firebasestorage.app",
  messagingSenderId: "242199365012",
  appId: "1:242199365012:web:5b2452c5e98105be0e7b81",
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);