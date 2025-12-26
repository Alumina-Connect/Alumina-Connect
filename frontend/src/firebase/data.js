import {
  collection,
  getDocs,
  doc,
  setDoc,
  getDoc,
  query,
  where,
  orderBy,
  runTransaction,
  addDoc,
  Timestamp,
  increment,
  updateDoc,
} from "firebase/firestore";
import { db } from "./config";

// --- POSTS ---

export const fetchPostById = async (postId) => {
  const postRef = doc(db, "posts", postId);
  const snap = await getDoc(postRef);

  if (!snap.exists()) {
    throw new Error("Post not found");
  }

  return snap.data();
};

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
}












export const toggleVote = async (collectionPath, userId, value) => {
  const itemRef = doc(db, ...collectionPath);
  const voteRef = doc(db, ...collectionPath, "votes", userId);
  
  await runTransaction(db, async (transaction) => {
    const itemSnap = await transaction.get(itemRef);
    const voteSnap = await transaction.get(voteRef);
    
    if (!itemSnap.exists()) {
      throw new Error("Item does not exist");
    }
    
    const currentData = itemSnap.data();
    const currentUpvotes = currentData.upvoteCount || 0;
    const currentDownvotes = currentData.downvoteCount || 0;
    
    let newUpvotes = currentUpvotes;
    let newDownvotes = currentDownvotes;
    
    if (!voteSnap.exists()) {
      // First time voting
      transaction.set(voteRef, {
        value,
        createdAt: Timestamp.now()
      });
      
      if (value === 1) {
        newUpvotes++;
      } else {
        newDownvotes++;
      }
    } else {
      // User has already voted
      const previousVote = voteSnap.data().value;
      
      if (previousVote === value) {
        // Remove vote (user clicked same button)
        transaction.delete(voteRef);
        
        if (value === 1) {
          newUpvotes--;
        } else {
          newDownvotes--;
        }
      } else {
        // Switch vote (upvote to downvote or vice versa)
        transaction.update(voteRef, {
          value,
          createdAt: Timestamp.now()
        });
        
        if (value === 1) {
          newUpvotes++;
          newDownvotes--;
        } else {
          newDownvotes++;
          newUpvotes--;
        }
      }
    }
    
    // Update the item's vote counts
    transaction.update(itemRef, {
      upvoteCount: newUpvotes,
      downvoteCount: newDownvotes
    });
  });
};

/**
 * Get user's vote value on a specific item (question or answer)
 * Returns 1 (upvote), -1 (downvote), or 0 (no vote)
 */
export const getUserVoteOnItem = async (collectionPath, userId = null) => {
  // If no userId provided, try to get current user
  const uid = userId || auth.currentUser?.uid;
  
  if (!uid) {
    return 0; // No user logged in
  }
  
  try {
    const voteRef = doc(db, ...collectionPath, "votes", uid);
    const voteSnap = await getDoc(voteRef);
    
    if (voteSnap.exists()) {
      return voteSnap.data().value; // 1, -1, or 0
    }
    return 0; // No vote document exists
  } catch (error) {
    console.error("Error getting user vote:", error);
    return 0;
  }
};



// ============================================
// QUESTIONS FUNCTIONS
// ============================================

/**
 * Create a new question (Student only)
 */
export const createQuestion = async ({ authorId, title, body, tags, visibilityCollegeId }) => {
  const questionsRef = collection(db, "questions");
  const questionDoc = await addDoc(questionsRef, {
    authorId,
    title,
    body,
    tags: tags || [],
    status: "open",
    createdAt: Timestamp.now(),
    updatedAt: null,
    upvoteCount: 0,
    downvoteCount: 0,
    answerCount: 0,
    visibilityCollegeId: visibilityCollegeId || null
  });
  return questionDoc.id;
};

/**
 * Fetch open questions
 */
export const fetchOpenQuestions = async (collegeId = null, userId = null) => {
  const questionsRef = collection(db, "questions");
  
  let q;
  if (collegeId) {
    q = query(
      questionsRef,
      where("status", "==", "open"),
      where("visibilityCollegeId", "==", collegeId),
      orderBy("createdAt", "desc")
    );
  } else {
    q = query(
      questionsRef,
      where("status", "==", "open"),
      orderBy("createdAt", "desc")
    );
  }
  
  const snapshot = await getDocs(q);
  const questions = [];
  
  // Get current user if not provided
  const uid = userId || auth.currentUser?.uid;
  
  for (const docSnap of snapshot.docs) {
    const userVote = await getUserVoteOnItem(["questions", docSnap.id], uid);
    questions.push({
      id: docSnap.id,
      ...docSnap.data(),
      userVote
    });
  }
  
  return questions;
};


/**
 * Fetch answered questions
 */
export const fetchAnsweredQuestions = async (collegeId = null, userId = null) => {
  const questionsRef = collection(db, "questions");
  
  let q;
  if (collegeId) {
    q = query(
      questionsRef,
      where("status", "==", "answered"),
      where("visibilityCollegeId", "==", collegeId),
      orderBy("upvoteCount", "desc")
    );
  } else {
    q = query(
      questionsRef,
      where("status", "==", "answered"),
      orderBy("upvoteCount", "desc")
    );
  }
  
  const snapshot = await getDocs(q);
  const questions = [];
  
  const uid = userId || auth.currentUser?.uid;
  
  for (const docSnap of snapshot.docs) {
    const userVote = await getUserVoteOnItem(["questions", docSnap.id], uid);
    questions.push({
      id: docSnap.id,
      ...docSnap.data(),
      userVote
    });
  }
  
  return questions;
};

/**
 * Fetch a single question with all its answers
 */
export const fetchQuestionWithAnswers = async (questionId) => {
  const questionRef = doc(db, "questions", questionId);
  const questionSnap = await getDoc(questionRef);
  
  if (!questionSnap.exists()) {
    throw new Error("Question not found");
  }
  
  const userVote = await getUserVoteOnItem(["questions", questionId]);
  const answers = await fetchAnswersForQuestion(questionId);
  
  return {
    id: questionSnap.id,
    ...questionSnap.data(),
    userVote,
    answers
  };
};

// ============================================
// ANSWERS FUNCTIONS
// ============================================

/**
 * Add an answer to a question (Alumni only)
 */
export const addAnswer = async ({ questionId, authorId, text, isAccepted = false }) => {
  const answersRef = collection(db, "questions", questionId, "answers");
  const answerDoc = await addDoc(answersRef, {
    authorId,
    text,
    createdAt: Timestamp.now(),
    updatedAt: null,
    isAccepted,
    upvoteCount: 0,
    downvoteCount: 0
  });
  
  // Update question
  const questionRef = doc(db, "questions", questionId);
  const updates = {
    answerCount: increment(1),
    updatedAt: Timestamp.now()
  };
  
  // If this is an accepted answer, mark question as answered
  if (isAccepted) {
    updates.status = "answered";
    updates.acceptedAnswerId = answerDoc.id;
  }
  
  await updateDoc(questionRef, updates);
  
  return answerDoc.id;
};

/**
 * Fetch all answers for a question
 */
export const fetchAnswersForQuestion = async (questionId, userId = null) => {
  const answersRef = collection(db, "questions", questionId, "answers");
  const q = query(answersRef, orderBy("upvoteCount", "desc"));
  const snapshot = await getDocs(q);
  
  const answers = [];
  for (const docSnap of snapshot.docs) {
    const userVote = await getUserVoteOnItem(
      ["questions", questionId, "answers", docSnap.id],
      userId
    );
    
    answers.push({
      id: docSnap.id,
      ...docSnap.data(),
      userVote
    });
  }
  
  return answers;
};

/**
 * Mark an answer as accepted
 */
export const markAnswerAsAccepted = async (questionId, answerId) => {
  const answerRef = doc(db, "questions", questionId, "answers", answerId);
  const questionRef = doc(db, "questions", questionId);
  
  await runTransaction(db, async (transaction) => {
    // Mark the answer as accepted
    transaction.update(answerRef, {
      isAccepted: true,
      updatedAt: Timestamp.now()
    });
    
    // Update the question
    transaction.update(questionRef, {
      status: "answered",
      acceptedAnswerId: answerId,
      updatedAt: Timestamp.now()
    });
  });
};




// ============================================
// PROJECTS FUNCTIONS
// ============================================

/**
 * Create a new project (Student only)
 */
export const createProject = async ({ 
  studentId, 
  title, 
  description, 
  fundNeeded, 
  tags,
  visibilityCollegeId 
}) => {
  const projectsRef = collection(db, "projects");
  const projectDoc = await addDoc(projectsRef, {
    studentId,
    title,
    description,
    fundNeeded: Number(fundNeeded),
    tags: tags || [],
    createdAt: Timestamp.now(),
    updatedAt: null,
    upvoteCount: 0,
    downvoteCount: 0,
    fundingStatus: "open", // open, funded, partial
    totalFunded: 0,
    mentorshipStatus: "open", // open, mentored
    mentorId: null,
    visibilityCollegeId: visibilityCollegeId || null
  });
  return projectDoc.id;
};

/**
 * Fetch all projects (sorted by upvotes)
 */
export const fetchProjects = async (collegeId = null, userId = null) => {
  const projectsRef = collection(db, "projects");
  
  let q;
  if (collegeId) {
    q = query(
      projectsRef,
      where("visibilityCollegeId", "==", collegeId),
      orderBy("upvoteCount", "desc")
    );
  } else {
    q = query(
      projectsRef,
      orderBy("upvoteCount", "desc")
    );
  }
  
  const snapshot = await getDocs(q);
  const projects = [];
  
  const uid = userId;
  
  for (const docSnap of snapshot.docs) {
    const userVote = await getUserVoteOnItem(["projects", docSnap.id], uid);
    projects.push({
      id: docSnap.id,
      ...docSnap.data(),
      userVote
    });
  }
  
  return projects;
};

/**
 * Update project funding
 */
export const fundProject = async (projectId, alumniId, amount, alumniName) => {
  const projectRef = doc(db, "projects", projectId);
  const fundingRef = collection(db, "projects", projectId, "fundings");
  
  await runTransaction(db, async (transaction) => {
    const projectSnap = await transaction.get(projectRef);
    
    if (!projectSnap.exists()) {
      throw new Error("Project not found");
    }
    
    const currentData = projectSnap.data();
    const newTotalFunded = (currentData.totalFunded || 0) + amount;
    const fundNeeded = currentData.fundNeeded || 0;
    
    // Add funding record
    const fundingDocRef = doc(fundingRef);
    transaction.set(fundingDocRef, {
      alumniId,
      alumniName,
      amount,
      createdAt: Timestamp.now()
    });
    
    // Update project
    const updates = {
      totalFunded: newTotalFunded,
      updatedAt: Timestamp.now()
    };
    
    // Update funding status
    if (newTotalFunded >= fundNeeded) {
      updates.fundingStatus = "funded";
    } else if (newTotalFunded > 0) {
      updates.fundingStatus = "partial";
    }
    
    transaction.update(projectRef, updates);
  });
};

/**
 * Offer mentorship to a project
 */
export const mentorProject = async (projectId, alumniId, alumniName) => {
  const projectRef = doc(db, "projects", projectId);
  
  await updateDoc(projectRef, {
    mentorshipStatus: "mentored",
    mentorId: alumniId,
    mentorName: alumniName,
    updatedAt: Timestamp.now()
  });
};

/**
 * Fetch fundings for a project
 */
export const fetchProjectFundings = async (projectId) => {
  const fundingsRef = collection(db, "projects", projectId, "fundings");
  const q = query(fundingsRef, orderBy("createdAt", "desc"));
  const snapshot = await getDocs(q);
  
  return snapshot.docs.map(docSnap => ({
    id: docSnap.id,
    ...docSnap.data()
  }));
};





//Hey! it's Ritesh, i have commented this out for now and using alternates


// // create new question (student)
// export async function createQuestion({ authorId, title, body, tags }) {
//   const questionsRef = collection(db, "questions");
//   await addDoc(questionsRef, {
//     authorId,
//     title,
//     body,
//     tags,
//     status: "open",
//     createdAt: new Date(),
//     updatedAt: null,
//     upvoteCount: 0,
//     downvoteCount: 0,
//     answerCount: 0,
//   });
// }

// // load all open questions
// export async function fetchOpenQuestions() {
//   const questionsRef = collection(db, "questions");
//   const q = query(
//     questionsRef,
//     where("status", "==", "open"),
//     orderBy("createdAt", "desc")
//   );
//   const snap = await getDocs(q);
//   return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
// }

// // load answered questions for Answers page
// export async function fetchAnsweredQuestions() {
//   const questionsRef = collection(db, "questions");
//   const q = query(
//     questionsRef,
//     where("status", "==", "answered"),
//     orderBy("createdAt", "desc")
//   );
//   const snap = await getDocs(q);
//   return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
// }

// // add answer (alumni)
// export async function addAnswer({ questionId, authorId, text, isAccepted }) {
//   const answersRef = collection(db, "questions", questionId, "answers");
//   const answerDoc = await addDoc(answersRef, {
//     authorId,
//     text,
//     createdAt: new Date(),
//     updatedAt: null,
//     isAccepted: !!isAccepted,
//     upvoteCount: 0,
//     downvoteCount: 0,
//   });

//   const questionRef = doc(db, "questions", questionId);
//   await updateDoc(questionRef, {
//     answerCount: increment(1),
//     status: "answered",
//   });

//   // optional: store accepted answer id on question
//   if (isAccepted) {
//     await updateDoc(questionRef, { acceptedAnswerId: answerDoc.id });
//   }
// }

// // generic vote helper on a question or answer

  // export async function voteOnItem({ collectionPath, userId, value }) {
  //   const itemRef = doc(db, ...collectionPath);
  //   const votesDocRef = doc(
  //     collection(db, ...collectionPath, "votes"),
  //     userId
  //   );

  //   const existing = await getDoc(votesDocRef);

  //   if (!existing.exists()) {
  //     // first‑time vote
  //     await setDoc(votesDocRef, {
  //       userId,
  //       value,
  //       createdAt: new Date(),
  //     });
  //     const field = value === 1 ? "upvoteCount" : "downvoteCount";
  //     await updateDoc(itemRef, { [field]: increment(1) });
  //   } else {
  //     const prev = existing.data().value;
  //     if (prev === value) {
  //       // remove vote
  //       await updateDoc(votesDocRef, { value: 0 });
  //       const field = value === 1 ? "upvoteCount" : "downvoteCount";
  //       await updateDoc(itemRef, { [field]: increment(-1) });
  //     } else {
  //       // switch up ↔ down
  //       const oldField = prev === 1 ? "upvoteCount" : "downvoteCount";
  //       const newField = value === 1 ? "upvoteCount" : "downvoteCount";
  //       await updateDoc(votesDocRef, { value });
  //       await updateDoc(itemRef, {
  //         [oldField]: increment(-1),
  //         [newField]: increment(1),
  //       });
  //     }
  //   }
  // }