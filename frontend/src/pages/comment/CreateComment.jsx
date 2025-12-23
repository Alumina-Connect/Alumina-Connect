import { useState } from "react";
import { saveComment } from "../../firebase/data";
import { useParams, useLocation } from "react-router-dom";

export default function CreateComment() {
  const { postId } = useParams();
  const location = useLocation();
  const { parentCommentId, rootCommentId } = location.state || {};

  const [formData, setFormData] = useState({
    authorId: "",
    authorRole: "",
    authorName: "",
    authorCollege: "",
    content: "",
    approved: false,
    flagged: false,
  });

  if (!postId) {
    return <p>Invalid post.</p>;
  }

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const commentId = crypto.randomUUID();

    const commentPayload = {
      commentId,
      postId,

      parentCommentId: parentCommentId || null,
      rootCommentId: rootCommentId || null,

      authorId: formData.authorId,
      authorRole: formData.authorRole,
      authorName: formData.authorName,
      authorCollege: formData.authorCollege,

      content: formData.content,

      upvotes: 0,
      downvotes: 0,

      approved: formData.approved,
      flagged: formData.flagged,

      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    try {
      await saveComment(commentId, commentPayload);
      console.log("Comment saved");

      setFormData({
        authorId: "",
        authorRole: "",
        authorName: "",
        authorCollege: "",
        content: "",
        approved: false,
        flagged: false,
      });
    } catch (error) {
      console.error("Error saving comment:", error);
    }
  };

  return (
    <div style={{ maxWidth: "600px" }}>
      <h3>Add Comment</h3>

      <form onSubmit={handleSubmit}>
        <fieldset>
          <legend>Author</legend>

          <input
            type="text"
            name="authorId"
            placeholder="Author UID"
            value={formData.authorId}
            onChange={handleChange}
            required
          />

          <br />
          <br />

          <select
            name="authorRole"
            value={formData.authorRole}
            onChange={handleChange}
            required
          >
            <option value="">Select Role</option>
            <option value="student">Student</option>
            <option value="alumni">Alumni</option>
          </select>

          <br />
          <br />

          <input
            type="text"
            name="authorName"
            placeholder="Author Name"
            value={formData.authorName}
            onChange={handleChange}
            required
          />

          <br />
          <br />

          <input
            type="text"
            name="authorCollege"
            placeholder="College"
            value={formData.authorCollege}
            onChange={handleChange}
            required
          />
        </fieldset>

        <br />

        <fieldset>
          <legend>Comment</legend>

          <textarea
            name="content"
            placeholder="Write your comment..."
            rows="5"
            value={formData.content}
            onChange={handleChange}
            required
          />
        </fieldset>

        <br />

        <fieldset>
          <legend>Moderation</legend>

          <label>
            <input
              type="checkbox"
              name="approved"
              checked={formData.approved}
              onChange={handleChange}
            />
            Approved
          </label>

          <br />
          <br />

          <label>
            <input
              type="checkbox"
              name="flagged"
              checked={formData.flagged}
              onChange={handleChange}
            />
            Flagged
          </label>
        </fieldset>

        <br />

        <button type="submit">Submit Comment</button>
      </form>
    </div>
  );
}
