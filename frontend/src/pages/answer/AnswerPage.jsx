import React, { useEffect, useState } from "react";
import {
  fetchAnsweredQuestions,
  fetchAnswersForQuestion,
  toggleVote,
  addAnswer,
} from "./../../firebase/data";
import { auth, userDetails } from "../../firebase/auth";
import { ThumbsUp, ThumbsDown, CheckCircle, MessageCircle, Send, Sparkles } from "lucide-react";
import { checkAnswerWithGemini } from "../../utils/geminiModeration";

export default function AnswersPage() {
  const [currentUser, setCurrentUser] = useState(null);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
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

  // ✅ NEW: Handle adding new answer
  async function handleAddAnswer(questionId, text) {
    if (!currentUser) return;
    if (!text.trim()) return;

    try {
      await addAnswer({
        questionId,
        authorId: currentUser.uid,
        text,
        isAccepted: false, // New answers are not auto-accepted
      });
      await load(); // Reload to get updated answers
    } catch (error) {
      console.error("Error adding answer:", error);
      alert("Failed to add answer. Please try again.");
    }
  }

  async function handleVoteQuestion(questionId, value) {
    if (!currentUser) return;

    setItems((prev) =>
      prev.map((q) => {
        if (q.id !== questionId) return q;

        const previousVote = q.userVote || 0;
        let newUpvotes = q.upvoteCount || 0;
        let newDownvotes = q.downvoteCount || 0;
        let newUserVote = value;

        if (previousVote === 0) {
          if (value === 1) newUpvotes++;
          else newDownvotes++;
        } else if (previousVote === value) {
          if (value === 1) newUpvotes--;
          else newDownvotes--;
          newUserVote = 0;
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
          ...q,
          upvoteCount: newUpvotes,
          downvoteCount: newDownvotes,
          userVote: newUserVote,
        };
      })
    );

    try {
      await toggleVote(["questions", questionId], currentUser.uid, value);
    } catch (error) {
      console.error("Error voting on question:", error);
      await load();
    }
  }

  async function handleVoteAnswer(questionId, answerId, value) {
    if (!currentUser) return;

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
            let newUserVote = value;

            if (previousVote === 0) {
              if (value === 1) newUpvotes++;
              else newDownvotes++;
            } else if (previousVote === value) {
              if (value === 1) newUpvotes--;
              else newDownvotes--;
              newUserVote = 0;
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
              userVote: newUserVote,
            };
          }),
        };
      })
    );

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
              <QuestionCard
                key={q.id}
                question={q}
                currentUser={currentUser}
                onVoteQuestion={handleVoteQuestion}
                onVoteAnswer={handleVoteAnswer}
                onAddAnswer={handleAddAnswer}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ✅ NEW: Question Card Component with Answer Box
function QuestionCard({ question, currentUser, onVoteQuestion, onVoteAnswer, onAddAnswer }) {
  const [showAnswerBox, setShowAnswerBox] = useState(false);

  return (
    <div className="bg-brand-card border border-brand-border rounded-2xl p-6 hover:border-brand-green/30 transition-colors">
      {/* Question Header */}
      <div className="mb-4">
        <h3 className="text-xl font-bold text-white mb-2">{question.title}</h3>
        <p className="text-brand-text mb-3">{question.body}</p>

        {/* Question Tags */}
        {question.tags && question.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-3">
            {question.tags.map((tag, idx) => (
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
            onClick={() => onVoteQuestion(question.id, 1)}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg transition-colors ${
              question.userVote === 1
                ? "bg-brand-green/20 text-brand-green"
                : "bg-brand-dark text-brand-muted hover:text-white"
            }`}
          >
            <ThumbsUp className="w-4 h-4" />
            <span className="text-sm font-medium">{question.upvoteCount || 0}</span>
          </button>

          <button
            onClick={() => onVoteQuestion(question.id, -1)}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg transition-colors ${
              question.userVote === -1
                ? "bg-red-500/20 text-red-400"
                : "bg-brand-dark text-brand-muted hover:text-white"
            }`}
          >
            <ThumbsDown className="w-4 h-4" />
            <span className="text-sm font-medium">{question.downvoteCount || 0}</span>
          </button>

          <span className="text-brand-muted text-sm ml-2">
            {question.answerCount || 0} {question.answerCount === 1 ? "answer" : "answers"}
          </span>
        </div>
      </div>

      {/* Answers Section */}
      <div className="border-t border-brand-border pt-4">
        <h4 className="text-sm font-bold text-brand-muted uppercase tracking-wider mb-3">
          Answers
        </h4>

        <div className="space-y-4">
          {question.answers && question.answers.length > 0 ? (
            question.answers.map((a) => (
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
                        onClick={() => onVoteAnswer(question.id, a.id, 1)}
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
                        onClick={() => onVoteAnswer(question.id, a.id, -1)}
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

        {/* ✅ NEW: Add Another Answer (Alumni Only) */}
        {currentUser.role === "alumni" && (
          <div className="mt-4 pt-4 border-t border-brand-border">
            {!showAnswerBox ? (
              <button
                onClick={() => setShowAnswerBox(true)}
                className="text-brand-green text-sm font-medium hover:underline"
              >
                + Write another answer
              </button>
            ) : (
              <AnswerBox
                question={question}
                onSubmit={(text) => {
                  onAddAnswer(question.id, text);
                  setShowAnswerBox(false);
                }}
                onCancel={() => setShowAnswerBox(false)}
              />
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// ✅ NEW: Answer Box Component (same as QuestionsPage)
function AnswerBox({ question, onSubmit, onCancel }) {
  const [text, setText] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [aiCheck, setAiCheck] = useState(true);

  async function handle(e) {
    e.preventDefault();
    if (!text.trim()) return;

    setIsSubmitting(true);
    try {
      // AI MODERATION
      if (aiCheck) {
        let aiResult;
        try {
          aiResult = await checkAnswerWithGemini({
            questionTitle: question.title,
            questionBody: question.body,
            answerText: text
          });
        } catch (aiError) {
          if (aiError.message === "QUOTA_EXCEEDED") {
            const proceed = confirm(
              "⚠️ AI Moderation Unavailable\n\nYour answer will be posted with basic validation only.\n\nContinue?"
            );
            if (!proceed) {
              setIsSubmitting(false);
              return;
            }
            aiResult = {
              relevant: true,
              spam: false,
              helpful: text.length >= 20
            };
          } else {
            throw aiError;
          }
        }

        if (aiResult.spam) {
          alert(`❌ Answer Rejected: ${aiResult.reason}`);
          setIsSubmitting(false);
          return;
        }

        if (!aiResult.relevant) {
          alert(`❌ Answer Rejected: ${aiResult.reason}`);
          setIsSubmitting(false);
          return;
        }

        if (!aiResult.helpful) {
          const proceed = confirm(
            `⚠️ AI Warning: ${aiResult.reason}\n\nDo you still want to post this answer?`
          );
          if (!proceed) {
            setIsSubmitting(false);
            return;
          }
        }
      }

      await onSubmit(text);
      setText("");
    } catch (error) {
      console.error("Error submitting answer:", error);
      alert("Failed to post answer. Try disabling AI check if the issue persists.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handle} className="space-y-3">
      <textarea
        placeholder="Write another answer... Share your experience and advice!"
        value={text}
        onChange={(e) => setText(e.target.value)}
        className="w-full bg-brand-dark border border-brand-border rounded-xl p-4 text-white placeholder-brand-muted/50 focus:border-brand-green focus:outline-none resize-none"
        rows="4"
        autoFocus
      />
      
      {/* AI CHECK TOGGLE */}
      <div className="flex items-center gap-2 p-2 bg-brand-green/10 rounded-lg">
        <input
          type="checkbox"
          id={`aiCheckAnswer-${question.id}`}
          checked={aiCheck}
          onChange={(e) => setAiCheck(e.target.checked)}
          className="w-4 h-4 accent-brand-green cursor-pointer"
        />
        <label htmlFor={`aiCheckAnswer-${question.id}`} className="flex items-center gap-2 text-xs text-brand-green cursor-pointer">
          <Sparkles className="w-3 h-3" />
          <span>AI Relevance Check</span>
        </label>
      </div>

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={isSubmitting || !text.trim()}
          className="flex items-center gap-2 px-4 py-2 bg-brand-green text-brand-black font-bold rounded-lg hover:bg-emerald-400 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Send className="w-4 h-4" />
          {isSubmitting ? "Submitting..." : "Submit Answer"}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 text-brand-muted hover:text-white transition-colors"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
