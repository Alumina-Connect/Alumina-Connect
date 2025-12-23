import { useEffect, useState } from "react";
import {
  fetchAllPosts,
  upvotePost,
  downvotePost,
} from "../../firebase/data";

export default function ShowPosts() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadPosts = async () => {
    try {
      const data = await fetchAllPosts();
      setPosts(data);
    } catch (err) {
      console.error("Failed to load posts:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPosts();
  }, []);

  const handleUpvote = async (postId) => {
    await upvotePost(postId);
    setPosts((prev) =>
      prev.map((p) =>
        p.postId === postId ? { ...p, upvotes: p.upvotes + 1 } : p
      )
    );
  };

  const handleDownvote = async (postId) => {
    await downvotePost(postId);
    setPosts((prev) =>
      prev.map((p) =>
        p.postId === postId ? { ...p, downvotes: p.downvotes + 1 } : p
      )
    );
  };

  if (loading) return <p>Loading posts...</p>;

  return (
    <div style={{ maxWidth: "800px", margin: "auto" }}>
      <h2>All Posts</h2>

      {posts.length === 0 && <p>No posts available.</p>}

      {posts.map((post) => (
        <div
          key={post.postId}
          style={{
            border: "1px solid #ccc",
            padding: "16px",
            marginBottom: "16px",
            borderRadius: "6px",
          }}
        >
          <h3>{post.title}</h3>

          <p>
            <strong>{post.authorName}</strong> · {post.authorCollege} ·{" "}
            <em>{post.category}</em>
          </p>

          <p>{post.content}</p>

          <p>
            <strong>Tags:</strong>{" "}
            {post.tags?.map((tag, i) => (
              <span key={i}>#{tag} </span>
            ))}
          </p>

          <div style={{ marginTop: "10px" }}>
            <button onClick={() => handleUpvote(post.postId)}>
              👍 {post.upvotes}
            </button>

            <button
              onClick={() => handleDownvote(post.postId)}
              style={{ marginLeft: "10px" }}
            >
              👎 {post.downvotes}
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
