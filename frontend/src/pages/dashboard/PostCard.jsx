import React, { useState, useEffect } from "react";
import { MessageSquare, Share2, ArrowUp, ArrowDown, MoreHorizontal, CheckCircle2 } from "lucide-react";
import ShowComments from "../comment/ShowComments";

export default function PostCard({ post, currentUser, onVote, defaultOpen = false }) {
  const [showComments, setShowComments] = useState(defaultOpen);

  useEffect(() => {
    if (defaultOpen) setShowComments(true);
  }, [defaultOpen]);

  const timeAgo = (dateString) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    const now = new Date();
    const diff = Math.floor((now - date) / 1000);
    if (diff < 60) return "just now";
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return `${Math.floor(diff / 86400)}d ago`;
  };

  const voteCount = (post.upvotes || 0) - (post.downvotes || 0);

  return (
    <div className="bg-brand-card border border-brand-border rounded-2xl overflow-hidden transition-all hover:border-brand-muted/30">
      
      
      <div className="p-6">
        
        
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
             
             <div className="w-10 h-10 rounded-full bg-brand-border flex items-center justify-center text-brand-text font-bold text-sm">
                {post.authorName[0]}
             </div>
             
             <div>
                <div className="flex items-center gap-2">
                   <span className="text-white font-semibold text-sm">{post.authorName}</span>
                   {post.authorRole === 'alumni' && (
                     <span className="bg-brand-green/10 text-brand-green text-[10px] font-bold px-2 py-0.5 rounded-full border border-brand-green/20">
                       ALUMNI
                     </span>
                   )}
                </div>
                <div className="text-brand-muted text-xs">
                   {post.educationTrack || "Student"} • {timeAgo(post.createdAt)}
                </div>
             </div>
          </div>

         
          {(voteCount > 5) && (
             <div className="flex items-center gap-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-1 rounded-lg text-xs font-medium">
                <CheckCircle2 size={12} /> <span>ANSWERED</span>
             </div>
          )}
        </div>

        
        <div className="mb-4">
           <h3 className="text-xl font-bold text-white mb-2 leading-tight">
             {post.title}
           </h3>
           <p className="text-brand-text/90 text-sm leading-relaxed whitespace-pre-wrap">
             {post.content}
           </p>
        </div>

        {/* Tags */}
        {post.tags?.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-6">
            {post.tags.map((tag, i) => (
              <span key={i} className="text-xs font-medium text-brand-muted bg-brand-dark px-3 py-1.5 rounded-md border border-brand-border">
                #{tag}
              </span>
            ))}
          </div>
        )}

        
        <div className="flex items-center justify-between pt-4 border-t border-brand-border">
           
           <div className="flex items-center gap-4">
              
              <div className="flex items-center bg-brand-dark border border-brand-border rounded-full p-1">
                 <button 
                   onClick={() => onVote(post.postId, 'up')}
                   className="p-1.5 text-brand-muted hover:text-brand-green hover:bg-brand-green/10 rounded-full transition-colors"
                 >
                   <ArrowUp size={16} />
                 </button>
                 <span className={`text-sm font-bold px-2 ${voteCount > 0 ? 'text-white' : 'text-brand-muted'}`}>
                    {voteCount}
                 </span>
                 <button 
                   onClick={() => onVote(post.postId, 'down')}
                   className="p-1.5 text-brand-muted hover:text-red-400 hover:bg-red-400/10 rounded-full transition-colors"
                 >
                   <ArrowDown size={16} />
                 </button>
              </div>

              
              <button 
                onClick={() => setShowComments(!showComments)}
                className="flex items-center gap-2 text-brand-muted hover:text-white text-sm font-medium transition-colors"
              >
                 <MessageSquare size={18} />
                 <span>{showComments ? "Hide Comments" : "Comments"}</span>
              </button>

              
              <button className="flex items-center gap-2 text-brand-muted hover:text-white text-sm font-medium transition-colors">
                 <Share2 size={18} />
                 <span className="hidden sm:inline">Share</span>
              </button>
           </div>

           <button className="text-brand-muted hover:text-white">
              <MoreHorizontal size={20} />
           </button>
        </div>
      </div>

      
      {showComments && (
        <div className="bg-[#081612] border-t border-brand-border p-6">
          <ShowComments postId={post.postId} currentUser={currentUser} />
        </div>
      )}
    </div>
  );
}