import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { fetchCommentsForPost, toggleCommentVote } from "../../firebase/data";
import { ArrowUp, ArrowDown, Reply, ShieldCheck } from "lucide-react";

const CommentItem = ({ comment, postId, depth = 0, currentUser, onVote }) => {
  const navigate = useNavigate();
  const canReply = currentUser?.role === "alumni";
  const isAlumni = comment.authorRole === 'alumni';
  
  const voteCount = (comment.upvotes || 0) - (comment.downvotes || 0);
  const isUpvoted = comment.upvotedBy?.includes(currentUser?.uid);
  const isDownvoted = comment.downvotedBy?.includes(currentUser?.uid);

  return (
    <div className={`relative ${depth > 0 ? "ml-4 sm:ml-8 mt-4" : "mt-6"}`}>
      {depth > 0 && (
         <div className="absolute -left-4 sm:-left-8 top-0 bottom-0 w-[2px] bg-brand-border rounded-full"></div>
      )}

      <div className={`group ${depth > 0 ? "relative" : ""}`}>
         {depth > 0 && (
             <div className="absolute -left-4 sm:-left-8 top-4 w-4 sm:w-8 h-[2px] bg-brand-border rounded-l-md"></div>
         )}
         
         <div className="flex items-start gap-3">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border ${isAlumni ? 'bg-brand-green text-brand-black border-brand-green' : 'bg-brand-border text-brand-muted border-transparent'}`}>
               {comment.authorName[0]}
            </div>

            <div className="flex-1">
               <div className="flex items-center gap-2 mb-1">
                  <span className="text-sm font-bold text-white">{comment.authorName}</span>
                  {isAlumni && (
                     <span className="flex items-center gap-1 bg-brand-green/20 text-brand-green text-[10px] font-bold px-1.5 py-0.5 rounded border border-brand-green/30">
                       <ShieldCheck size={10} /> ALUMNI
                     </span>
                  )}
                  <span className="text-xs text-brand-muted">• {voteCount} pts</span>
               </div>

               <p className="text-sm text-brand-text/80 mb-2 leading-relaxed">
                 {comment.content}
               </p>

               <div className="flex items-center gap-4">
                  <div className="flex items-center gap-1">
                     <button onClick={() => onVote(comment.commentId, 'up')} className={`transition-colors ${isUpvoted ? 'text-brand-green' : 'text-brand-muted hover:text-brand-green'}`}>
                        <ArrowUp size={14} />
                     </button>
                     <button onClick={() => onVote(comment.commentId, 'down')} className={`transition-colors ${isDownvoted ? 'text-red-400' : 'text-brand-muted hover:text-red-400'}`}>
                        <ArrowDown size={14} />
                     </button>
                  </div>

                  {canReply && (
                     <button 
                        onClick={() => navigate(`/posts/${postId}/create-comment`, { state: { parentCommentId: comment.commentId } })}
                        className="flex items-center gap-1 text-xs font-bold text-brand-muted hover:text-white transition-colors"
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
    </div>
  );
};

export default function ShowComments({ postId, currentUser }) {
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (postId) {
        fetchCommentsForPost(postId)
          .then(data => {
              setComments(data);
              setLoading(false);
          })
          .catch(err => {
              console.error("Failed to load comments:", err);
              setError("Failed to load discussion.");
              setLoading(false);
          });
    }
  }, [postId]);

  const handleCommentVote = async (commentId, type) => {
    const userId = currentUser.uid;
    setComments(prev => prev.map(c => {
       if(c.commentId !== commentId) return c;

       let newUpvotes = c.upvotes || 0;
       let newDownvotes = c.downvotes || 0;
       let newUpvotedBy = c.upvotedBy || [];
       let newDownvotedBy = c.downvotedBy || [];

       if (type === 'up') {
         if (newUpvotedBy.includes(userId)) {
            newUpvotes--;
            newUpvotedBy = newUpvotedBy.filter(id => id !== userId);
         } else {
            newUpvotes++;
            newUpvotedBy = [...newUpvotedBy, userId];
            if (newDownvotedBy.includes(userId)) {
               newDownvotes--;
               newDownvotedBy = newDownvotedBy.filter(id => id !== userId);
            }
         }
       } else {
         if (newDownvotedBy.includes(userId)) {
            newDownvotes--;
            newDownvotedBy = newDownvotedBy.filter(id => id !== userId);
         } else {
            newDownvotes++;
            newDownvotedBy = [...newDownvotedBy, userId];
            if (newUpvotedBy.includes(userId)) {
               newUpvotes--;
               newUpvotedBy = newUpvotedBy.filter(id => id !== userId);
            }
         }
       }

       return { ...c, upvotes: newUpvotes, downvotes: newDownvotes, upvotedBy: newUpvotedBy, downvotedBy: newDownvotedBy };
    }));
    
    await toggleCommentVote(commentId, userId, type);
  };

  const buildTree = (flatComments) => {
    // Sort logic moved here since we removed it from Firebase
    const sorted = [...flatComments].sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
    
    const map = {};
    const roots = [];
    sorted.forEach(c => map[c.commentId] = { ...c, replies: [] });
    sorted.forEach(c => {
      if (c.parentCommentId && map[c.parentCommentId]) {
        map[c.parentCommentId].replies.push(map[c.commentId]);
      } else {
        roots.push(map[c.commentId]);
      }
    });
    // Sort roots by highest score
    return roots.sort((a, b) => ((b.upvotes||0) - (b.downvotes||0)) - ((a.upvotes||0) - (a.downvotes||0)));
  };

  const commentTree = buildTree(comments);

  if (loading) return <div className="text-xs text-brand-green animate-pulse">Loading discussion...</div>;
  if (error) return <div className="text-xs text-red-400">{error}</div>;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
         <h4 className="text-sm font-bold text-white">Discussion</h4>
         <div className="flex items-center gap-1 text-xs text-brand-muted">
            Sort by: <span className="text-white font-medium">Top Rated</span>
         </div>
      </div>

      <Link to={`/posts/${postId}/create-comment`} className="block mb-8 group">
         <div className="w-full bg-brand-dark border border-brand-border rounded-xl p-3 flex items-center justify-between transition-all group-hover:border-brand-green/50">
             <span className="text-sm text-brand-muted pl-1">Add to the discussion...</span>
             <span className="bg-brand-green text-brand-black text-xs font-bold px-3 py-1.5 rounded-lg group-hover:bg-emerald-400">
               Reply
             </span>
         </div>
      </Link>

      {commentTree.length === 0 ? (
        <div className="text-center py-8 border-t border-dashed border-brand-border">
           <p className="text-sm text-brand-muted">No comments yet.</p>
           <p className="text-xs text-brand-muted/60">Be the first to share your thoughts.</p>
        </div>
      ) : (
        commentTree.map((c) => (
          <CommentItem 
            key={c.commentId} 
            comment={c} 
            postId={postId} 
            currentUser={currentUser} 
            onVote={handleCommentVote}
          />
        ))
      )}
    </div>
  );
}