// firebase/auth.js
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  GoogleAuthProvider,
  GithubAuthProvider,
  signInWithPopup,
} from "firebase/auth";
import { app } from "./config";
import { doc } from "firebase/firestore";
import { db } from "./config";
import { setDoc } from "firebase/firestore";
import { getDoc } from "firebase/firestore";

export const auth = getAuth(app);

// Email/Password Auth
export const signupWithEmail = (email, password) =>
  createUserWithEmailAndPassword(auth, email, password);

export const loginWithEmail = (email, password) =>
  signInWithEmailAndPassword(auth, email, password);

// Google OAuth Provider
const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  prompt: 'select_account'
});

export const signInWithGoogle = () => {
  return signInWithPopup(auth, googleProvider);
};

// GitHub OAuth Provider
const githubProvider = new GithubAuthProvider();
githubProvider.setCustomParameters({
  allow_signup: 'true'
});

export const signInWithGithub = () => {
  return signInWithPopup(auth, githubProvider);
};

// User Profile Management
export const saveUserProfile = async (uid, profileData) => {
  const userRef = doc(db, "userRoles", uid);
  return setDoc(userRef, {
    ...profileData,
    updatedAt: new Date().toISOString(),
  }, { merge: true });
};

// ✅ NEW: Check if user profile exists in Firestore
export const checkUserProfileExists = async (uid) => {
  try {
    const userRef = doc(db, "userRoles", uid);
    const userSnap = await getDoc(userRef);
    return userSnap.exists();
  } catch (error) {
    console.error("Error checking user profile:", error);
    return false;
  }
};

export const logout = () => signOut(auth);

export const getCurrentUser = () => {
  return auth.currentUser;
};

export const userDetails = async (uid) => {
  const userRef = doc(db, "userRoles", uid);
  const userSnap = await getDoc(userRef);
  return userSnap.exists() ? userSnap.data() : null;
};
