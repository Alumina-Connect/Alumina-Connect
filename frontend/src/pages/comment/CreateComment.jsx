import { useState, useEffect } from "react";
import { saveComment } from "../../firebase/data";
import { useParams, useLocation, useNavigate } from "react-router-dom";
import { auth, userDetails } from "../../firebase/auth";
import { ArrowLeft, Sparkles, MessageCircle } from "lucide-react";

export default function CreateComment() {
  const { postId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { parentCommentId, rootCommentId } = location.state || {};

  const [content, setContent] = useState("");
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [aiCheck, setAiCheck] = useState(true);

  useEffect(() => {
    const init = async () => {
      const user = auth.currentUser;
      if (!user) { navigate("/login"); return; }
      const data = await userDetails(user.uid);
      
      if (parentCommentId && data.role !== "alumni") {
        alert("Only Alumni are allowed to reply to comments.");
        navigate(-1);
        return;
      }
      setCurrentUser({ ...data, uid: user.uid });
      setLoading(false);
    };
    init();
  }, [postId, parentCommentId, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!content.trim()) return;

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
      content: content,
      upvotes: 0,
      downvotes: 0,
      approved: true,
      flagged: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    try {
      await saveComment(commentId, commentPayload);
      navigate("/dashboard", { state: { expandedPostId: postId } });
    } catch (error) {
      console.error(error);
      alert("Failed to post comment.");
    }
  };

  if (loading) return <div className="min-h-screen bg-brand-black flex items-center justify-center text-brand-green">Loading...</div>;

  return (
    <div className="min-h-screen bg-brand-black text-brand-text p-6 flex justify-center font-sans">
        <div className="w-full max-w-xl mt-10">
            <button onClick={() => navigate(-1)} className="mb-6 flex items-center gap-2 text-brand-muted hover:text-white transition">
                <ArrowLeft size={18} /> Cancel
            </button>

            <div className="bg-brand-card border border-brand-border rounded-2xl p-6 shadow-2xl relative overflow-hidden">
                {/* Decorative Background Blur */}
                <div className="absolute top-0 right-0 w-32 h-32 bg-brand-green/5 rounded-full blur-3xl pointer-events-none"></div>

                <div className="flex items-center gap-3 mb-6 relative z-10">
                   <div className="w-10 h-10 rounded-full bg-brand-green/10 flex items-center justify-center text-brand-green">
                      <MessageCircle size={20} />
                   </div>
                   <h2 className="text-xl font-bold text-white">
                      {parentCommentId ? "Reply to Comment" : "Add to Discussion"}
                   </h2>
                </div>

                <div className="flex items-center gap-3 mb-6 p-3 bg-brand-dark rounded-xl border border-brand-border">
                    <div className="w-8 h-8 rounded-full bg-brand-card border border-brand-border flex items-center justify-center font-bold text-xs text-brand-green shadow-inner">
                        {currentUser.fullName[0]}
                    </div>
                    <div>
                        <p className="font-bold text-sm text-white">{currentUser.fullName}</p>
                        <p className="text-[10px] text-brand-muted uppercase tracking-wide">
                            {currentUser.role} • {currentUser.collegeName}
                        </p>
                    </div>
                </div>

                <form onSubmit={handleSubmit}>
                    <textarea
                        className="w-full bg-brand-black border border-brand-border rounded-xl p-4 text-white placeholder-brand-muted/50 focus:border-brand-green focus:ring-1 focus:ring-brand-green/20 outline-none min-h-[150px] resize-none transition-all mb-4"
                        placeholder={parentCommentId ? "Write your reply here..." : "What are your thoughts on this?"}
                        value={content}
                        onChange={(e) => setContent(e.target.value)}
                        required
                        autoFocus
                    />

                    <div className="flex items-center justify-between">
                         <div className="flex items-center gap-2 group cursor-pointer">
                             <input 
                                type="checkbox" 
                                id="aiCheck"
                                checked={aiCheck}
                                onChange={(e) => setAiCheck(e.target.checked)}
                                className="w-4 h-4 accent-brand-green bg-brand-dark border-brand-muted rounded cursor-pointer"
                             />
                             <label htmlFor="aiCheck" className="text-xs text-brand-muted group-hover:text-white cursor-pointer flex items-center gap-1 transition-colors">
                                <Sparkles size={12} /> AI Relevance Check
                             </label>
                         </div>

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