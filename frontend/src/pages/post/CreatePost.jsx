import { useEffect, useState } from "react";
import { savePost } from "../../firebase/data";
import { auth, userDetails } from "../../firebase/auth";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, PenLine } from "lucide-react";
import { checkPostWithGemini } from "../../utils/geminiModeration";

export default function CreatePost() {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState(null);
  const [aiCheck, setAiCheck] = useState(true);

  const [formData, setFormData] = useState({
    title: "",
    content: "",
    category: "",
    tags: "",
  });

  useEffect(() => {
    const fetchUser = async () => {
      const user = auth.currentUser;
      if (!user) {
        navigate("/login");
        return;
      }

      const profile = await userDetails(user.uid);
      if (profile.role !== "alumni") {
        alert("Only Alumni can create posts!");
        navigate("/dashboard");
        return;
      }

      setCurrentUser({ ...profile, uid: user.uid });
      setIsLoading(false);
    };
    fetchUser();
  }, [navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!currentUser) return;

    if (!formData.title.trim() || !formData.content.trim()) {
      alert("Title and content are required");
      return;
    }

    try {
      // AI MODERATION
      if (aiCheck) {
        const aiResult = await checkPostWithGemini({
          title: formData.title,
          content: formData.content,
          category: formData.category,
          tags: formData.tags
            .split(",")
            .map((t) => t.trim())
            .filter(Boolean),
        });

        if (aiResult.spam || !aiResult.allowed) {
          alert(aiResult.reason || "Post rejected by AI moderation");
          return;
        }
      }

      const postId = crypto.randomUUID();

      const postPayload = {
        postId,
        authorId: currentUser.uid,
        authorRole: currentUser.role,
        authorName: currentUser.fullName,
        authorCollege: currentUser.collegeName,
        educationTrack: currentUser.educationTrack || null,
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
        approved: true,
        flagged: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      await savePost(postId, postPayload);
      navigate("/dashboard");
    } catch (error) {
      console.error(error);
      alert("Failed to create post (AI error)");
    }
  };

  if (isLoading)
    return (
      <div className="min-h-screen bg-brand-black flex items-center justify-center text-brand-green">
        Loading...
      </div>
    );

  return (
    <div className="min-h-screen bg-brand-black text-brand-text font-sans p-6 flex justify-center">
      <div className="w-full max-w-2xl">
        {/* Navigation */}
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-brand-muted hover:text-white mb-6 transition-colors"
        >
          <ArrowLeft size={18} /> Back to Dashboard
        </button>

        <div className="bg-brand-card border border-brand-border rounded-2xl p-8 shadow-2xl">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-full bg-brand-green/10 flex items-center justify-center text-brand-green">
              <PenLine size={20} />
            </div>
            <h2 className="text-2xl font-bold text-white">Create New Post</h2>
          </div>

          {/* Author Badge */}
          <div className="bg-brand-dark border border-brand-border rounded-lg p-3 mb-6 flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-brand-border flex items-center justify-center font-bold text-xs text-brand-muted">
              {currentUser.fullName[0]}
            </div>
            <div>
              <p className="text-sm font-bold text-white">
                {currentUser.fullName}
              </p>
              <p className="text-xs text-brand-muted">
                Posting as Alumni • {currentUser.collegeName}
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs font-bold text-brand-muted uppercase tracking-wider mb-2">
                Title
              </label>
              <input
                type="text"
                name="title"
                placeholder="What's on your mind?"
                className="w-full bg-brand-black border border-brand-border rounded-xl p-4 text-white placeholder-brand-muted/50 focus:border-brand-green focus:outline-none transition-colors"
                value={formData.title}
                onChange={handleChange}
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-brand-muted uppercase tracking-wider mb-2">
                Category
              </label>
              <div className="relative">
                <select
                  name="category"
                  className="w-full bg-brand-black border border-brand-border rounded-xl p-4 text-white appearance-none focus:border-brand-green focus:outline-none transition-colors cursor-pointer"
                  value={formData.category}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select a Topic</option>
                  <option value="placements">Placements</option>
                  <option value="internships">Internships</option>
                  <option value="higher_studies">Higher Studies</option>
                  <option value="mistakes">Mistakes to Avoid</option>
                </select>
                <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-brand-muted">
                  ▼
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-brand-muted uppercase tracking-wider mb-2">
                Content
              </label>
              <textarea
                name="content"
                rows="6"
                placeholder="Share your experience, advice, or questions..."
                className="w-full bg-brand-black border border-brand-border rounded-xl p-4 text-white placeholder-brand-muted/50 focus:border-brand-green focus:outline-none transition-colors resize-none"
                value={formData.content}
                onChange={handleChange}
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-brand-muted uppercase tracking-wider mb-2">
                Tags
              </label>
              <input
                type="text"
                name="tags"
                placeholder="e.g. Interview, Resume, Tips (comma separated)"
                className="w-full bg-brand-black border border-brand-border rounded-xl p-4 text-white placeholder-brand-muted/50 focus:border-brand-green focus:outline-none transition-colors"
                value={formData.tags}
                onChange={handleChange}
              />
            </div>
            <div className="flex items-center gap-2 mb-2">
              <input
                type="checkbox"
                checked={aiCheck}
                onChange={(e) => setAiCheck(e.target.checked)}
                className="accent-brand-green"
                id="aiPostCheck"
              />
              <label
                htmlFor="aiPostCheck"
                className="text-xs text-brand-muted flex items-center gap-1"
              >
                <PenLine size={12} /> AI content quality check
              </label>
            </div>

            <button
              type="submit"
              className="w-full bg-brand-green text-brand-black font-bold py-4 rounded-xl hover:bg-emerald-400 transition-colors shadow-lg shadow-brand-green/20 mt-4"
            >
              Publish Post
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
