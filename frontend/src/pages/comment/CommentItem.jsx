import { Link } from "react-router-dom";

export default function CommentItem({ comment, postId, depth = 0 }) {
  return (
    <div style={{ marginLeft: depth * 20, marginTop: "10px" }}>
      <p>
        <strong>{comment.authorName}</strong> ({comment.authorRole})
      </p>

      <p>{comment.content}</p>

      <small>
        👍 {comment.upvotes} | 👎 {comment.downvotes}
      </small>

      <div>
        <Link
          to={`/posts/${postId}/create-comment`}
          state={{
            parentCommentId: comment.commentId,
            rootCommentId: comment.rootCommentId || comment.commentId,
          }}
        >
          Reply
        </Link>
      </div>

      {comment.replies?.map((reply) => (
        <CommentItem
          key={reply.commentId}
          comment={reply}
          postId={postId}
          depth={depth + 1}
        />
      ))}
    </div>
  );
}
