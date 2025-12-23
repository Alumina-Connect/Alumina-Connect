import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { fetchCommentsForPost } from "../../firebase/data";
import CommentItem from "./CommentItem";

const buildCommentTree = (comments) => {
  const map = {};
  const roots = [];

  comments.forEach((c) => {
    map[c.commentId] = { ...c, replies: [] };
  });

  comments.forEach((c) => {
    if (c.parentCommentId) {
      map[c.parentCommentId]?.replies.push(map[c.commentId]);
    } else {
      roots.push(map[c.commentId]);
    }
  });

  return roots;
};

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
const tree = buildCommentTree(comments);

  return (
    <div style={{ maxWidth: "700px", margin: "auto" }}>
      <h2>Comments</h2>

      <Link to={`/posts/${postId}/create-comment`}>
        ➕ Add Comment
      </Link>

      <hr />

      {tree.length === 0 ? (
        <p>No comments yet.</p>
      ) : (
        tree.map((comment) => (
          <CommentItem
            key={comment.commentId}
            comment={comment}
            postId={postId}
          />
        ))
      )}
    </div>
  );
}
