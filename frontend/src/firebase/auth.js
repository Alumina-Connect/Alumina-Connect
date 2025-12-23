// firebase/auth.js
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth";
import { app } from "./config";
import { doc } from "firebase/firestore";
import { db } from "./config"; // Ensure you have firestore.js exporting 'db'
import { setDoc } from "firebase/firestore";
import { getDoc } from "firebase/firestore";

export const auth = getAuth(app);

export const signupWithEmail = (email, password) =>
  createUserWithEmailAndPassword(auth, email, password);


export const loginWithEmail = (email, password) =>
  signInWithEmailAndPassword(auth, email, password);

export const saveUserProfile = async (uid, profileData) => {
  // Saves data to a "userRoles" collection using the UID as the document ID
  const userRef = doc(db, "userRoles", uid);
  return setDoc(userRef, {
    ...profileData,
    updatedAt: new Date().toISOString(),
  }, { merge: true }); // merge: true prevents overwriting existing fields accidentally
};

export const logout = () => signOut(auth);


export const getCurrentUser = () => {
  return auth.currentUser;
};

export const userDetails = async (uid) => {
  const userRef = doc(db, "userRoles", uid);
  const userSnap = await getDoc(userRef);
  return userSnap.data();
};