import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { fetchCommentsForPost, toggleCommentVote } from "../../firebase/data";
import { ArrowUp, ArrowDown, Reply, ShieldCheck } from "lucide-react";

const CommentItem = ({ comment, postId, depth = 0, currentUser, onVote }) => {
  const navigate = useNavigate();
  const canReply = currentUser?.role === "alumni";
  const isAlumni = comment.authorRole === "alumni";

  const voteCount = (comment.upvotes || 0) - (comment.downvotes || 0);
  const isUpvoted = comment.upvotedBy?.includes(currentUser?.uid);
  const isDownvoted = comment.downvotedBy?.includes(currentUser?.uid);

  return (
    <div className={`relative ${depth > 0 ? "ml-4 sm:ml-8 mt-4" : "mt-6"}`}>
      <div className="flex items-start gap-3">
        <div
          className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border ${
            isAlumni
              ? "bg-brand-green text-brand-black border-brand-green"
              : "bg-brand-border text-brand-muted border-transparent"
          }`}
        >
          {comment.authorName[0]}
        </div>

        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-sm font-bold text-white">
              {comment.authorName}
            </span>
            {isAlumni && (
              <span className="flex items-center gap-1 bg-brand-green/20 text-brand-green text-[10px] font-bold px-1.5 py-0.5 rounded">
                <ShieldCheck size={10} /> ALUMNI
              </span>
            )}
            <span className="text-xs text-brand-muted">• {voteCount} pts</span>
          </div>

          <p className="text-sm text-brand-text/80 mb-2">
            {comment.content}
          </p>

          <div className="flex items-center gap-4">
            <button onClick={() => onVote(comment.commentId, "up")}>
              <ArrowUp size={14} />
            </button>
            <button onClick={() => onVote(comment.commentId, "down")}>
              <ArrowDown size={14} />
            </button>

            {canReply && (
              <button
                onClick={() =>
                  navigate(`/posts/${postId}/create-comment`, {
                    state: { parentCommentId: comment.commentId },
                  })
                }
                className="flex items-center gap-1 text-xs text-brand-muted"
              >
                <Reply size={12} /> Reply
              </button>
            )}
          </div>
        </div>
      </div>

      {comment.replies?.map((reply) => (
        <CommentItem
          key={reply.commentId}
          comment={reply}
          postId={postId}
          depth={depth + 1}
          currentUser={currentUser}
          onVote={onVote}
        />
      ))}
    </div>
  );
};

export default function ShowComments({ currentUser, postId }) {
//   const { postId } = useParams(); // ✅ THIS WAS MISSING

  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
  if (!postId) return;

  const loadComments = async () => {
    try {
      const data = await fetchCommentsForPost(postId);
      setComments(data);
    } catch (err) {
      setError("Failed to load discussion.");
    } finally {
      setLoading(false);
    }
  };

  loadComments();
}, [postId]);

  if (loading) {
    return (
      <div className="text-xs text-brand-green animate-pulse">
        Loading discussion...
      </div>
    );
  }

  if (error) {
    return <div className="text-xs text-red-400">{error}</div>;
  }

  return (
    <div>
      <h4 className="text-sm font-bold text-white mb-4">Discussion</h4>

      <Link to={`/posts/${postId}/create-comment`} className="block mb-6">
        <div className="bg-brand-dark border border-brand-border rounded-xl p-3 flex justify-between">
          <span className="text-sm text-brand-muted">
            Add to the discussion...
          </span>
          <span className="bg-brand-green text-brand-black text-xs font-bold px-3 py-1.5 rounded-lg">
            Reply
          </span>
        </div>
      </Link>

      {comments.length === 0 ? (
        <div className="text-sm text-brand-muted">No comments yet.</div>
      ) : (
        comments.map((c) => (
          <CommentItem
            key={c.commentId}
            comment={c}
            postId={postId}
            currentUser={currentUser}
            onVote={toggleCommentVote}
          />
        ))
      )}
    </div>
  );
}
