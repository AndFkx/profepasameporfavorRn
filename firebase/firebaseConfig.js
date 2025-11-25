import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
const firebaseConfig = {
  apiKey: "AIzaSyASjwEisZS4ctqzI5kU0Dp7DZhQ2yeh9vI",
  authDomain: "apifirebase-acccb.firebaseapp.com",
  projectId: "apifirebase-acccb",
  storageBucket: "apifirebase-acccb.firebasestorage.app",
  messagingSenderId: "472578122698",
  appId: "1:472578122698:web:12027f53f879da074f2533"
};
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
export { auth, db };