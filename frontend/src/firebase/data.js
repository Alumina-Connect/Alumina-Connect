import {
  collection,
  getDocs,
  doc,
  setDoc,
  getDoc,
  query,
  where,
  orderBy,
  runTransaction
} from "firebase/firestore";
import { db } from "./config";

// --- POSTS ---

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

export const fetchPostsForDashboard = async (collegeName, educationTrack) => {
  const postsRef = collection(db, "posts");
  // We fetch by time, then filter in JS to avoid complex index requirements
  const q = query(postsRef, orderBy("createdAt", "desc")); 
  
  const snapshot = await getDocs(q);
  const allPosts = snapshot.docs.map((docSnap) => docSnap.data());

  return allPosts.filter(post => 
    post.authorCollege === collegeName && 
    post.educationTrack === educationTrack
  );
};

export const togglePostVote = async (postId, userId, type) => {
  const postRef = doc(db, "posts", postId);

  await runTransaction(db, async (transaction) => {
    const postDoc = await transaction.get(postRef);
    if (!postDoc.exists()) throw "Post does not exist!";

    const data = postDoc.data();
    const upvotedBy = data.upvotedBy || [];
    const downvotedBy = data.downvotedBy || [];
    
    let newUpvotes = data.upvotes || 0;
    let newDownvotes = data.downvotes || 0;
    let newUpvotedBy = [...upvotedBy];
    let newDownvotedBy = [...downvotedBy];

    if (type === 'up') {
      if (newUpvotedBy.includes(userId)) {
        newUpvotes--;
        newUpvotedBy = newUpvotedBy.filter(id => id !== userId);
      } else {
        newUpvotes++;
        newUpvotedBy.push(userId);
        if (newDownvotedBy.includes(userId)) {
          newDownvotes--;
          newDownvotedBy = newDownvotedBy.filter(id => id !== userId);
        }
      }
    } else if (type === 'down') {
      if (newDownvotedBy.includes(userId)) {
        newDownvotes--;
        newDownvotedBy = newDownvotedBy.filter(id => id !== userId);
      } else {
        newDownvotes++;
        newDownvotedBy.push(userId);
        if (newUpvotedBy.includes(userId)) {
          newUpvotes--;
          newUpvotedBy = newUpvotedBy.filter(id => id !== userId);
        }
      }
    }

    transaction.update(postRef, {
      upvotes: newUpvotes,
      downvotes: newDownvotes,
      upvotedBy: newUpvotedBy,
      downvotedBy: newDownvotedBy
    });
  });
};

// --- COMMENTS ---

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

export const fetchCommentsForPost = async (postId) => {
  // FIXED: Removed 'orderBy' to prevent "Missing Index" error.
  // We will sort in the UI component instead.
  const q = query(
    collection(db, "comments"),
    where("postId", "==", postId)
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => doc.data());
};

export const toggleCommentVote = async (commentId, userId, type) => {
  const commentRef = doc(db, "comments", commentId);

  await runTransaction(db, async (transaction) => {
    const commentDoc = await transaction.get(commentRef);
    if (!commentDoc.exists()) throw "Comment does not exist!";

    const data = commentDoc.data();
    const upvotedBy = data.upvotedBy || [];
    const downvotedBy = data.downvotedBy || [];
    
    let newUpvotes = data.upvotes || 0;
    let newDownvotes = data.downvotes || 0;
    let newUpvotedBy = [...upvotedBy];
    let newDownvotedBy = [...downvotedBy];

    if (type === 'up') {
      if (newUpvotedBy.includes(userId)) {
        newUpvotes--;
        newUpvotedBy = newUpvotedBy.filter(id => id !== userId);
      } else {
        newUpvotes++;
        newUpvotedBy.push(userId);
        if (newDownvotedBy.includes(userId)) {
          newDownvotes--;
          newDownvotedBy = newDownvotedBy.filter(id => id !== userId);
        }
      }
    } else if (type === 'down') {
      if (newDownvotedBy.includes(userId)) {
        newDownvotes--;
        newDownvotedBy = newDownvotedBy.filter(id => id !== userId);
      } else {
        newDownvotes++;
        newDownvotedBy.push(userId);
        if (newUpvotedBy.includes(userId)) {
          newUpvotes--;
          newUpvotedBy = newUpvotedBy.filter(id => id !== userId);
        }
      }
    }

    transaction.update(commentRef, {
      upvotes: newUpvotes,
      downvotes: newDownvotes,
      upvotedBy: newUpvotedBy,
      downvotedBy: newDownvotedBy
    });
  });
};