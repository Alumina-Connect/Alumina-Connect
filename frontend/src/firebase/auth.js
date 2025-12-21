// firebase/auth.js
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth";
import { app } from "./config";

export const auth = getAuth(app);

export const signupWithEmail = (email, password) =>
  createUserWithEmailAndPassword(auth, email, password);

 export const loginWithEmail = (email, password) =>
  signInWithEmailAndPassword(auth, email, password);

export const saveUserProfile = async (uid, profileData) => {
  // Saves data to a "users" collection using the UID as the document ID
  const userRef = doc(db, "users", uid);
  return setDoc(userRef, {
    ...profileData,
    updatedAt: new Date().toISOString(),
  }, { merge: true }); // merge: true prevents overwriting existing fields accidentally
};
export const logout = () => signOut(auth);
