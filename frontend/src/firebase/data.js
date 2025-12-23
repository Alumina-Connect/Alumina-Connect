import {
  collection,
  getDocs,
  doc,
  updateDoc,
  increment,
  query, 
  where,
  setDoc, 
  getDoc
} from "firebase/firestore";

import { db } from "./config";

// CREATE / UPDATE post
export const savePost = async (postId, postData) => {
  const postRef = doc(db, "posts", postId);

  return setDoc(
    postRef,
    {
      ...postData,
      updatedAt: new Date().toISOString(),
    },
    { merge: true }
  );
};

// READ post
export const fetchPost = async (postId) => {
  const postRef = doc(db, "posts", postId);
  const postSnap = await getDoc(postRef);

  if (!postSnap.exists()) {
    throw new Error("Post not found");
  }

  return postSnap.data();
};

// READ all posts
export const fetchAllPosts = async () => {
  const postsRef = collection(db, "posts");
  const snapshot = await getDocs(postsRef);

  return snapshot.docs.map((docSnap) => docSnap.data());
};

// UPVOTE
export const upvotePost = async (postId) => {
  const postRef = doc(db, "posts", postId);
  return updateDoc(postRef, {
    upvotes: increment(1),
  });
};

// DOWNVOTE
export const downvotePost = async (postId) => {
  const postRef = doc(db, "posts", postId);
  return updateDoc(postRef, {
    downvotes: increment(1),
  });
};

// Create/Update comment
export const saveComment = async (commentId, commentData) => {
  const commentRef = doc(db, "comments", commentId);

  return setDoc(
    commentRef,
    {
      ...commentData,
      updatedAt: new Date().toISOString(),
    },
    { merge: true }
  );
};

// Fetch comments for a post
export const fetchCommentsForPost = async (postId) => {
  const q = query(
    collection(db, "comments"),
    where("postId", "==", postId)
  );

  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => doc.data());
};


// Upvote comment
export const upvoteComment = async (commentId) => {
  const commentRef = doc(db, "comments", commentId);
  return updateDoc(commentRef, {
    upvotes: increment(1),
  });
};

// Downvote comment
export const downvoteComment = async (commentId) => {
  const commentRef = doc(db, "comments", commentId);
  return updateDoc(commentRef, {
    downvotes: increment(1),
  });
};
