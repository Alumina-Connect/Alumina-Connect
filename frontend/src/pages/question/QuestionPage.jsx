import React, { useEffect, useState } from "react";
import {
  createQuestion,
  fetchOpenQuestions,
  addAnswer,
  toggleVote,
} from "./../../firebase/data";
import { auth, userDetails } from "../../firebase/auth";
import { 
  ThumbsUp, 
  ThumbsDown, 
  MessageCircle, 
  Send,
  HelpCircle,
  User,
  Sparkles
} from "lucide-react";
import { checkQuestionWithGemini, checkAnswerWithGemini } from "../../utils/geminiModeration";

export default function QuestionsPage() {
  const [questions, setQuestions] = useState([]);
  const [newTitle, setNewTitle] = useState("");
  const [newBody, setNewBody] = useState("");
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [aiCheck, setAiCheck] = useState(true);

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged(async (firebaseUser) => {
      if (firebaseUser) {
        const data = await userDetails(firebaseUser.uid);
        setUser({
          uid: firebaseUser.uid,
          email: firebaseUser.email,
          ...data,
        });
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (user) {
      loadQuestions();
    }
  }, [user]);

  async function loadQuestions() {
    try {
      const data = await fetchOpenQuestions(user?.collegeId, user?.uid);
      setQuestions(data);
    } catch (error) {
      console.error("Error loading questions:", error);
    }
  }

  async function handleAsk(e) {
    e.preventDefault();
    if (!user) return;
    if (!newTitle.trim()) return;

    setIsSubmitting(true);
    try {
      // AI MODERATION
      if (aiCheck) {
        let aiResult;
        try {
          aiResult = await checkQuestionWithGemini({
            title: newTitle,
            body: newBody
          });
        } catch (aiError) {
          if (aiError.message === "QUOTA_EXCEEDED") {
            const proceed = confirm(
              "⚠️ AI Moderation Unavailable\n\nYour question will be posted with basic validation only.\n\nContinue?"
            );
            if (!proceed) {
              setIsSubmitting(false);
              return;
            }
            aiResult = {
              legitimate: newTitle.length >= 5,
              spam: false
            };
          } else {
            throw aiError;
          }
        }

        if (aiResult.spam) {
          alert(`❌ Question Rejected: ${aiResult.reason}`);
          setIsSubmitting(false);
          return;
        }

        if (!aiResult.legitimate) {
          alert(`❌ Question Rejected: ${aiResult.reason}`);
          setIsSubmitting(false);
          return;
        }
      }

      await createQuestion({
        authorId: user.uid,
        title: newTitle,
        body: newBody,
        tags: [],
        visibilityCollegeId: user.collegeId || null,
      });

      setNewTitle("");
      setNewBody("");
      await loadQuestions();
      alert("✅ Question posted successfully!");
    } catch (error) {
      console.error("Error creating question:", error);
      alert("Failed to create question. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleAnswer(questionId, text) {
    if (!user) return;
    if (!text.trim()) return;

    try {
      await addAnswer({
        questionId,
        authorId: user.uid,
        text,
        isAccepted: true,
      });
      await loadQuestions();
    } catch (error) {
      console.error("Error adding answer:", error);
      alert("Failed to add answer. Please try again.");
    }
  }

  async function handleVoteQuestion(questionId, value) {
    if (!user) return;

    // Optimistic UI update
    setQuestions((prev) =>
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
      await toggleVote(["questions", questionId], user.uid, value);
    } catch (error) {
      console.error("Error voting on question:", error);
      await loadQuestions();
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-brand-black flex items-center justify-center">
        <div className="text-brand-green animate-pulse">Loading questions...</div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-brand-black flex items-center justify-center">
        <div className="text-brand-text">Please log in to see questions.</div>
      </div>
    );
  }

  const fullName = user.fullName || "User";
  const role = user.role || "student";
  const collegeName = user.collegeName || "";

  return (
    <div className="min-h-screen bg-brand-black text-brand-text font-sans p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">Questions</h1>
          <p className="text-brand-muted">
            Hello, <span className="text-brand-text font-medium">{fullName}</span> ({role}
            {collegeName ? ` @ ${collegeName}` : ""})
          </p>
        </div>

        {/* Ask Question Form (Students Only) */}
        {role === "student" && (
          <div className="bg-brand-card border border-brand-border rounded-2xl p-6 mb-8">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-brand-green/10 flex items-center justify-center">
                <HelpCircle className="w-5 h-5 text-brand-green" />
              </div>
              <h2 className="text-xl font-bold text-white">Ask a Question</h2>
            </div>

            <form onSubmit={handleAsk} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-brand-muted uppercase tracking-wider mb-2">
                  Question Title
                </label>
                <input
                  type="text"
                  placeholder="What do you need help with?"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full bg-brand-dark border border-brand-border rounded-xl p-4 text-white placeholder-brand-muted/50 focus:border-brand-green focus:outline-none transition-colors"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-brand-muted uppercase tracking-wider mb-2">
                  Details
                </label>
                <textarea
                  placeholder="Provide more context about your question..."
                  value={newBody}
                  onChange={(e) => setNewBody(e.target.value)}
                  className="w-full bg-brand-dark border border-brand-border rounded-xl p-4 text-white placeholder-brand-muted/50 focus:border-brand-green focus:outline-none resize-none transition-colors"
                  rows="4"
                />
              </div>

              {/* AI CHECK TOGGLE */}
              <div className="flex items-center gap-2 p-3 bg-brand-green/10 rounded-xl border border-brand-green/20">
                <input
                  type="checkbox"
                  id="aiCheckQuestion"
                  checked={aiCheck}
                  onChange={(e) => setAiCheck(e.target.checked)}
                  className="w-4 h-4 accent-brand-green cursor-pointer"
                />
                <label htmlFor="aiCheckQuestion" className="flex items-center gap-2 text-sm text-brand-green cursor-pointer">
                  <Sparkles className="w-4 h-4" />
                  <span>AI Quality Check (Recommended)</span>
                </label>
              </div>

              <button
                type="submit"
                disabled={isSubmitting || !newTitle.trim()}
                className="flex items-center gap-2 px-6 py-3 bg-brand-green text-brand-black font-bold rounded-xl hover:bg-emerald-400 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-brand-green/20"
              >
                <Send className="w-4 h-4" />
                {isSubmitting ? "Posting..." : "Ask Question"}
              </button>
            </form>
          </div>
        )}

        {/* Questions List */}
        <div className="space-y-6">
          {questions.length === 0 ? (
            <div className="bg-brand-card border border-brand-border rounded-2xl p-12 text-center">
              <MessageCircle className="w-16 h-16 text-brand-muted mx-auto mb-4 opacity-50" />
              <h3 className="text-white font-bold text-lg mb-2">No questions yet</h3>
              <p className="text-brand-muted">
                {role === "student" 
                  ? "Be the first to ask a question!"
                  : "No open questions at the moment."}
              </p>
            </div>
          ) : (
            questions.map((q) => (
              <QuestionCard
                key={q.id}
                question={q}
                user={user}
                onVote={handleVoteQuestion}
                onAnswer={handleAnswer}
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
}

// Question Card Component
function QuestionCard({ question, user, onVote, onAnswer }) {
  const [showAnswerBox, setShowAnswerBox] = useState(false);

  return (
    <div className="bg-brand-card border border-brand-border rounded-2xl p-6 hover:border-brand-green/30 transition-colors">
      {/* Question Header */}
      <div className="flex items-start gap-3 mb-4">
        <div className="w-10 h-10 rounded-full bg-brand-border flex items-center justify-center flex-shrink-0">
          <User className="w-5 h-5 text-brand-muted" />
        </div>
        <div className="flex-1">
          <h3 className="text-xl font-bold text-white mb-2">{question.title}</h3>
          {question.body && (
            <p className="text-brand-text mb-3 whitespace-pre-wrap">{question.body}</p>
          )}

          {/* Tags */}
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

          {/* Vote and Answer Stats */}
          <div className="flex items-center gap-4">
            <button
              onClick={() => onVote(question.id, 1)}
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
              onClick={() => onVote(question.id, -1)}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg transition-colors ${
                question.userVote === -1
                  ? "bg-red-500/20 text-red-400"
                  : "bg-brand-dark text-brand-muted hover:text-white"
              }`}
            >
              <ThumbsDown className="w-4 h-4" />
              <span className="text-sm font-medium">{question.downvoteCount || 0}</span>
            </button>

            <div className="flex items-center gap-2 text-brand-muted text-sm">
              <MessageCircle className="w-4 h-4" />
              <span>{question.answerCount || 0} answers</span>
            </div>
          </div>
        </div>
      </div>

      {/* Answer Box for Alumni */}
      {user.role === "alumni" && (
        <div className="mt-4 pt-4 border-t border-brand-border">
          {!showAnswerBox ? (
            <button
              onClick={() => setShowAnswerBox(true)}
              className="text-brand-green text-sm font-medium hover:underline"
            >
              + Write an answer
            </button>
          ) : (
            <AnswerBox
              question={question}
              onSubmit={(text) => {
                onAnswer(question.id, text);
                setShowAnswerBox(false);
              }}
              onCancel={() => setShowAnswerBox(false)}
            />
          )}
        </div>
      )}
    </div>
  );
}

// Answer Box Component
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
        placeholder="Write your answer... Share your experience and advice!"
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
          id="aiCheckAnswer"
          checked={aiCheck}
          onChange={(e) => setAiCheck(e.target.checked)}
          className="w-4 h-4 accent-brand-green cursor-pointer"
        />
        <label htmlFor="aiCheckAnswer" className="flex items-center gap-2 text-xs text-brand-green cursor-pointer">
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
