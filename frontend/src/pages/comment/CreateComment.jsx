import { useState, useEffect } from "react";
import { useParams, useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft, Sparkles, MessageCircle } from "lucide-react";

import { auth, userDetails } from "../../firebase/auth";
import { saveComment, fetchPostById } from "../../firebase/data";
import { checkCommentWithGemini } from "../../utils/geminiModeration";

export default function CreateComment() {
  const { postId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const { parentCommentId, rootCommentId } = location.state || {};

  const [content, setContent] = useState("");
  const [currentUser, setCurrentUser] = useState(null);
  const [post, setPost] = useState(null);

  const [userLoading, setUserLoading] = useState(true);
  const [postLoading, setPostLoading] = useState(true);
  const [aiCheck, setAiCheck] = useState(true);

  // --------------------------------------------------
  // Load POST (for AI context)
  // --------------------------------------------------
  useEffect(() => {
    const loadPost = async () => {
      try {
        const data = await fetchPostById(postId);
        setPost(data);
      } catch (err) {
        console.error("Failed to load post:", err);
      } finally {
        setPostLoading(false);
      }
    };

    loadPost();
  }, [postId]);

  // --------------------------------------------------
  // Load USER
  // --------------------------------------------------
  useEffect(() => {
    const initUser = async () => {
      const user = auth.currentUser;
      if (!user) {
        navigate("/login");
        return;
      }

      const data = await userDetails(user.uid);

      // Only alumni can reply to comments
      if (parentCommentId && data.role !== "alumni") {
        alert("Only Alumni are allowed to reply to comments.");
        navigate(-1);
        return;
      }

      setCurrentUser({ ...data, uid: user.uid });
      setUserLoading(false);
    };

    initUser();
  }, [parentCommentId, navigate]);

  // --------------------------------------------------
  // Submit Comment
  // --------------------------------------------------
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!content.trim() || !currentUser) return;

    try {
      // ---------- AI MODERATION ----------
      if (aiCheck && post?.title && post?.content) {
        const aiResult = await checkCommentWithGemini({
          postTitle: post.title,
          postContent: post.content,
          commentContent: content,
        });

        if (aiResult.spam) {
          alert(aiResult.reason);
          return;
        }

        if (!aiResult.relevant) {
          alert(aiResult.reason);
          return;
        }
      }

      // ---------- SAVE COMMENT ----------
      const commentId = crypto.randomUUID();

      const commentPayload = {
        commentId,
        postId,
        parentCommentId: parentCommentId || null,
        rootCommentId: rootCommentId || null,
        authorId: currentUser.uid,
        authorRole: currentUser.role,
        authorName: currentUser.fullName,
        authorCollege: currentUser.collegeName,
        content,
        upvotes: 0,
        downvotes: 0,
        approved: true,
        flagged: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      await saveComment(commentId, commentPayload);

      navigate("/dashboard", { state: { expandedPostId: postId } });
    } catch (err) {
      console.error("Comment submit failed:", err);
      alert("AI moderation failed. Try again or disable AI check.");
    }
  };

  // --------------------------------------------------
  // Loading UI
  // --------------------------------------------------
  if (userLoading || postLoading) {
    return (
      <div className="min-h-screen bg-brand-black flex items-center justify-center text-brand-green">
        Loading...
      </div>
    );
  }

  // --------------------------------------------------
  // UI
  // --------------------------------------------------
  return (
    <div className="min-h-screen bg-brand-black text-brand-text p-6 flex justify-center font-sans">
      <div className="w-full max-w-xl mt-10">
        <button
          onClick={() => navigate(-1)}
          className="mb-6 flex items-center gap-2 text-brand-muted hover:text-white transition"
        >
          <ArrowLeft size={18} /> Cancel
        </button>

        <div className="bg-brand-card border border-brand-border rounded-2xl p-6 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-brand-green/5 rounded-full blur-3xl pointer-events-none"></div>

          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-full bg-brand-green/10 flex items-center justify-center text-brand-green">
              <MessageCircle size={20} />
            </div>
            <h2 className="text-xl font-bold text-white">
              {parentCommentId ? "Reply to Comment" : "Add to Discussion"}
            </h2>
          </div>

          <div className="flex items-center gap-3 mb-6 p-3 bg-brand-dark rounded-xl border border-brand-border">
            <div className="w-8 h-8 rounded-full bg-brand-card border border-brand-border flex items-center justify-center font-bold text-xs text-brand-green">
              {currentUser.fullName[0]}
            </div>
            <div>
              <p className="font-bold text-sm text-white">
                {currentUser.fullName}
              </p>
              <p className="text-[10px] text-brand-muted uppercase tracking-wide">
                {currentUser.role} • {currentUser.collegeName}
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            <textarea
              className="w-full bg-brand-black border border-brand-border rounded-xl p-4 text-white placeholder-brand-muted/50 focus:border-brand-green focus:ring-1 focus:ring-brand-green/20 outline-none min-h-[150px] resize-none transition-all mb-4"
              placeholder={
                parentCommentId
                  ? "Write your reply here..."
                  : "What are your thoughts on this?"
              }
              value={content}
              onChange={(e) => setContent(e.target.value)}
              required
              autoFocus
            />

            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 text-xs text-brand-muted cursor-pointer">
                <input
                  type="checkbox"
                  checked={aiCheck}
                  onChange={(e) => setAiCheck(e.target.checked)}
                  className="w-4 h-4 accent-brand-green"
                />
                <Sparkles size={12} /> AI Relevance Check
              </label>

              <button
                type="submit"
                className="bg-brand-green text-brand-black font-bold px-6 py-2.5 rounded-lg hover:bg-emerald-400 transition-all shadow-lg shadow-brand-green/20 text-sm"
              >
                Post Comment
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}