import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBISW36zdg9Qwt1Tdlpq37hWIm85NpXpL4",
  authDomain: "alumini-connect-1b2df.firebaseapp.com",
  projectId: "alumini-connect-1b2df",
  storageBucket: "alumini-connect-1b2df.firebasestorage.app",
  messagingSenderId: "166729785794",
  appId: "1:166729785794:web:ef0470c3d1adf8d9dbf65b",
};

export const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);