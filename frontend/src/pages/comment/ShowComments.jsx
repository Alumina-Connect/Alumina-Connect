import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { fetchCommentsForPost } from "../../firebase/data";

export default function ShowComments() {
  const { postId } = useParams();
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
        console.error(err);
        setError("Failed to load comments");
      } finally {
        setLoading(false);
      }
    };

    loadComments();
  }, [postId]);

  if (!postId) {
    return <p>Invalid post.</p>;
  }

  if (loading) {
    return <p>Loading comments...</p>;
  }

  if (error) {
    return <p>{error}</p>;
  }

  return (
    <div style={{ maxWidth: "700px", margin: "auto" }}>
      <h2>Comments</h2>

      <Link to={`/posts/${postId}/comment`}>
        ➕ Add Comment
      </Link>

      <hr />

      {comments.length === 0 ? (
        <p>No comments yet.</p>
      ) : (
        comments.map((comment) => (
          <div
            key={comment.commentId}
            style={{
              border: "1px solid #ddd",
              padding: "12px",
              marginBottom: "12px",
              borderRadius: "6px",
            }}
          >
            <p><strong>{comment.authorName}</strong> ({comment.authorRole})</p>
            <p>{comment.content}</p>

            <small>
              👍 {comment.upvotes} | 👎 {comment.downvotes}
            </small>
          </div>
        ))
      )}
    </div>
  );
}
