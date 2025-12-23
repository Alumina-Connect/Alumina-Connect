import { useState } from "react";
import { savePost } from "../../firebase/data";
import { upvotePost, downvotePost } from "../../firebase/data";

export default function CreatePost() {
  const [formData, setFormData] = useState({
    authorId: "",
    authorRole: "",
    authorName: "",
    authorCollege: "",
    title: "",
    content: "",
    category: "",
    tags: "",
    approved: false,
    flagged: false,
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const postId = crypto.randomUUID(); // Firestore doc ID

    const postPayload = {
      postId,
      authorId: formData.authorId,
      authorRole: formData.authorRole,
      authorName: formData.authorName,
      authorCollege: formData.authorCollege,
      title: formData.title,
      content: formData.content,
      category: formData.category,
      tags: formData.tags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      upvotes: 0,
      downvotes: 0,
      commentCount: 0,
      approved: formData.approved,
      flagged: formData.flagged,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    try {
      await savePost(postId, postPayload);
      console.log("Post saved successfully");

      // Optional: reset form
      setFormData({
        authorId: "",
        authorRole: "",
        authorName: "",
        authorCollege: "",
        title: "",
        content: "",
        category: "",
        tags: "",
        approved: false,
        flagged: false,
      });
    } catch (error) {
      console.error("Error saving post:", error);
    }
  };

  return (
    <div style={{ maxWidth: "700px", margin: "auto" }}>
      <h2>Create Post</h2>

      <form onSubmit={handleSubmit}>
        <fieldset>
          <legend>Author Details</legend>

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
          <legend>Post Content</legend>

          <input
            type="text"
            name="title"
            placeholder="Post Title"
            value={formData.title}
            onChange={handleChange}
            required
          />

          <br />
          <br />

          <select
            name="category"
            value={formData.category}
            onChange={handleChange}
            required
          >
            <option value="">Select Category</option>
            <option value="placements">Placements</option>
            <option value="guidance">Guidance</option>
            <option value="mistakes">Mistakes</option>
            <option value="internships">Internships</option>
          </select>

          <br />
          <br />

          <textarea
            name="content"
            placeholder="Write your post..."
            rows="8"
            value={formData.content}
            onChange={handleChange}
            required
          />

          <br />
          <br />

          <input
            type="text"
            name="tags"
            placeholder="Tags (comma separated)"
            value={formData.tags}
            onChange={handleChange}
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

        <button type="submit">Submit Post</button>
      </form>
    </div>
  );
}
