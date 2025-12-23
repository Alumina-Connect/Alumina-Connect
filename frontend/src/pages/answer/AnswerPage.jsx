// AnswersPage.jsx
import React, { useEffect, useState } from "react";
import {
  fetchAnsweredQuestions,
  fetchAnswersForQuestion,
  toggleVote,
} from "./../../firebase/data";
import { auth, userDetails } from "../../firebase/auth";
import { ThumbsUp, ThumbsDown, CheckCircle, MessageCircle } from "lucide-react";

export default function AnswersPage() {
  const [currentUser, setCurrentUser] = useState(null);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Get current user
    const unsubscribe = auth.onAuthStateChanged(async (firebaseUser) => {
      if (firebaseUser) {
        const userData = await userDetails(firebaseUser.uid);
        setCurrentUser({
          uid: firebaseUser.uid,
          ...userData
        });
      } else {
        setCurrentUser(null);
      }
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (currentUser) {
      load();
    }
  }, [currentUser]);

  async function load() {
  if (!currentUser) return;
  
  try {
    setLoading(true);
    const questions = await fetchAnsweredQuestions(currentUser?.collegeId, currentUser?.uid);
    
    // Fetch answers for each question
    const withAnswers = await Promise.all(
      questions.map(async (q) => {
        const answers = await fetchAnswersForQuestion(q.id, currentUser?.uid);
        return { ...q, answers };
      })
    );
    
    setItems(withAnswers);
  } catch (error) {
    console.error("Error loading answered questions:", error);
  } finally {
    setLoading(false);
  }
}


  async function handleVoteQuestion(questionId, value) {
    if (!currentUser) return;

    // Optimistic UI update
    setItems((prev) =>
      prev.map((q) => {
        if (q.id !== questionId) return q;

        const previousVote = q.userVote || 0;
        let newUpvotes = q.upvoteCount || 0;
        let newDownvotes = q.downvoteCount || 0;

        // Calculate new vote counts based on the logic
        if (previousVote === 0) {
          // First time voting
          if (value === 1) newUpvotes++;
          else newDownvotes++;
        } else if (previousVote === value) {
          // Remove vote (clicking same button)
          if (value === 1) newUpvotes--;
          else newDownvotes--;
          value = 0; // Reset to no vote
        } else {
          // Switch vote
          if (value === 1) {
            newUpvotes++;
            newDownvotes--;
          } else {
            newDownvotes++;
            newUpvotes--;
          }
        }

        return {
          ...q,
          upvoteCount: newUpvotes,
          downvoteCount: newDownvotes,
          userVote: value,
        };
      })
    );

    // Update in Firestore
    try {
      await toggleVote(["questions", questionId], currentUser.uid, value);
    } catch (error) {
      console.error("Error voting on question:", error);
      // Reload to sync with server state
      await load();
    }
  }

  async function handleVoteAnswer(questionId, answerId, value) {
    if (!currentUser) return;

    // Optimistic UI update
    setItems((prev) =>
      prev.map((q) => {
        if (q.id !== questionId) return q;

        return {
          ...q,
          answers: q.answers.map((a) => {
            if (a.id !== answerId) return a;

            const previousVote = a.userVote || 0;
            let newUpvotes = a.upvoteCount || 0;
            let newDownvotes = a.downvoteCount || 0;

            if (previousVote === 0) {
              if (value === 1) newUpvotes++;
              else newDownvotes++;
            } else if (previousVote === value) {
              if (value === 1) newUpvotes--;
              else newDownvotes--;
              value = 0;
            } else {
              if (value === 1) {
                newUpvotes++;
                newDownvotes--;
              } else {
                newDownvotes++;
                newUpvotes--;
              }
            }

            return {
              ...a,
              upvoteCount: newUpvotes,
              downvoteCount: newDownvotes,
              userVote: value,
            };
          }),
        };
      })
    );

    // Update in Firestore
    try {
      await toggleVote(
        ["questions", questionId, "answers", answerId],
        currentUser.uid,
        value
      );
    } catch (error) {
      console.error("Error voting on answer:", error);
      await load();
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-brand-black flex items-center justify-center">
        <div className="text-brand-green animate-pulse">Loading answered questions...</div>
      </div>
    );
  }

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-brand-black flex items-center justify-center">
        <div className="text-brand-text">Please log in to view answers.</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-brand-black text-brand-text font-sans p-6">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">Answered Questions</h1>
          <p className="text-brand-muted">
            Browse questions that have received answers from alumni
          </p>
        </div>

        {items.length === 0 ? (
          <div className="bg-brand-card border border-brand-border rounded-2xl p-12 text-center">
            <MessageCircle className="w-16 h-16 text-brand-muted mx-auto mb-4" />
            <h3 className="text-white font-bold text-lg mb-2">No answered questions yet</h3>
            <p className="text-brand-muted">
              Be the first to answer a question!
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {items.map((q) => (
              <div
                key={q.id}
                className="bg-brand-card border border-brand-border rounded-2xl p-6 hover:border-brand-green/30 transition-colors"
              >
                {/* Question Header */}
                <div className="mb-4">
                  <h3 className="text-xl font-bold text-white mb-2">{q.title}</h3>
                  <p className="text-brand-text mb-3">{q.body}</p>

                  {/* Question Tags */}
                  {q.tags && q.tags.length > 0 && (
                    <div className="flex flex-wrap gap-2 mb-3">
                      {q.tags.map((tag, idx) => (
                        <span
                          key={idx}
                          className="px-3 py-1 bg-brand-green/10 text-brand-green text-xs font-medium rounded-full"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Question Vote Buttons */}
                  <div className="flex items-center gap-4">
                    <button
                      onClick={() => handleVoteQuestion(q.id, 1)}
                      className={`flex items-center gap-2 px-3 py-1.5 rounded-lg transition-colors ${
                        q.userVote === 1
                          ? "bg-brand-green/20 text-brand-green"
                          : "bg-brand-dark text-brand-muted hover:text-white"
                      }`}
                    >
                      <ThumbsUp className="w-4 h-4" />
                      <span className="text-sm font-medium">{q.upvoteCount || 0}</span>
                    </button>

                    <button
                      onClick={() => handleVoteQuestion(q.id, -1)}
                      className={`flex items-center gap-2 px-3 py-1.5 rounded-lg transition-colors ${
                        q.userVote === -1
                          ? "bg-red-500/20 text-red-400"
                          : "bg-brand-dark text-brand-muted hover:text-white"
                      }`}
                    >
                      <ThumbsDown className="w-4 h-4" />
                      <span className="text-sm font-medium">{q.downvoteCount || 0}</span>
                    </button>

                    <span className="text-brand-muted text-sm ml-2">
                      {q.answerCount || 0} {q.answerCount === 1 ? "answer" : "answers"}
                    </span>
                  </div>
                </div>

                {/* Answers Section */}
                <div className="border-t border-brand-border pt-4">
                  <h4 className="text-sm font-bold text-brand-muted uppercase tracking-wider mb-3">
                    Answers
                  </h4>

                  <div className="space-y-4">
                    {q.answers && q.answers.length > 0 ? (
                      q.answers.map((a) => (
                        <div
                          key={a.id}
                          className={`bg-brand-dark rounded-xl p-4 border ${
                            a.isAccepted
                              ? "border-brand-green/50"
                              : "border-brand-border"
                          }`}
                        >
                          <div className="flex items-start gap-3">
                            {a.isAccepted && (
                              <CheckCircle className="w-5 h-5 text-brand-green flex-shrink-0 mt-0.5" />
                            )}
                            <div className="flex-1">
                              <p className="text-brand-text mb-3">{a.text}</p>

                              <div className="flex items-center gap-3">
                                <button
                                  onClick={() => handleVoteAnswer(q.id, a.id, 1)}
                                  className={`flex items-center gap-2 px-2.5 py-1 rounded-lg transition-colors text-sm ${
                                    a.userVote === 1
                                      ? "bg-brand-green/20 text-brand-green"
                                      : "bg-brand-black text-brand-muted hover:text-white"
                                  }`}
                                >
                                  <ThumbsUp className="w-3.5 h-3.5" />
                                  <span className="font-medium">{a.upvoteCount || 0}</span>
                                </button>

                                <button
                                  onClick={() => handleVoteAnswer(q.id, a.id, -1)}
                                  className={`flex items-center gap-2 px-2.5 py-1 rounded-lg transition-colors text-sm ${
                                    a.userVote === -1
                                      ? "bg-red-500/20 text-red-400"
                                      : "bg-brand-black text-brand-muted hover:text-white"
                                  }`}
                                >
                                  <ThumbsDown className="w-3.5 h-3.5" />
                                  <span className="font-medium">{a.downvoteCount || 0}</span>
                                </button>

                                {a.isAccepted && (
                                  <span className="text-brand-green text-xs font-medium">
                                    Accepted Answer
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      ))
                    ) : (
                      <p className="text-brand-muted text-sm">No answers yet</p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}