import React, { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth, userDetails } from "../../firebase/auth";
import { Plus, TrendingUp, ThumbsUp, ThumbsDown, Users, IndianRupee, Sparkles } from "lucide-react";
import {
  createProject,
  fetchProjects,
  toggleVote,
  fundProject,
  mentorProject,
} from "../../firebase/data";
import { checkProjectWithGemini } from "../../utils/geminiModeration";

export default function ProjectPage() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [projects, setProjects] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [fundNeeded, setFundNeeded] = useState("");
  const [tags, setTags] = useState("");
  const [aiCheck, setAiCheck] = useState(true); // ✅ AI moderation toggle

  /* ---------- AUTH ---------- */
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        const data = await userDetails(firebaseUser.uid);
        setUser({ ...data, uid: firebaseUser.uid });
      } else {
        setUser(null);
      }
      setLoading(false);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (user) {
      loadProjects();
    }
  }, [user]);

  /* ---------- LOAD PROJECTS ---------- */
  async function loadProjects() {
    try {
      const data = await fetchProjects(user?.collegeId, user?.uid);
      setProjects(data);
    } catch (error) {
      console.error("Error loading projects:", error);
    }
  }

  /* ---------- POST PROJECT ---------- */
  const handlePost = async () => {
    if (!title || !description || !fundNeeded) {
      alert("Please fill in all required fields.");
      return;
    }

    const fundAmount = Number(fundNeeded);
    if (isNaN(fundAmount) || fundAmount <= 0) {
      alert("Please enter a valid funding amount.");
      return;
    }

    setIsSubmitting(true);
    try {
      // ✅ AI MODERATION
      if (aiCheck) {
        const tagsArray = tags.split(",").map(t => t.trim()).filter(Boolean);
        
        const aiResult = await checkProjectWithGemini({
          title,
          description,
          fundNeeded: fundAmount,
          tags: tagsArray,
        });

        // Check if it's spam
        if (aiResult.spam) {
          alert(`❌ Project Rejected: ${aiResult.reason}`);
          setIsSubmitting(false);
          return;
        }

        // Check if it's legitimate
        if (!aiResult.legitimate) {
          alert(`❌ Project Rejected: ${aiResult.reason}`);
          setIsSubmitting(false);
          return;
        }

        // Check if funding is reasonable
        if (!aiResult.reasonable) {
          const proceed = confirm(
            `⚠️ AI Warning: ${aiResult.reason}\n\nDo you still want to proceed?`
          );
          if (!proceed) {
            setIsSubmitting(false);
            return;
          }
        }

        // Show success message if all checks passed
        if (aiResult.legitimate && !aiResult.spam && aiResult.reasonable) {
          console.log("✅ AI Check Passed:", aiResult.reason);
        }
      }

      // ✅ CREATE PROJECT
      await createProject({
        studentId: user.uid,
        title,
        description,
        fundNeeded: fundAmount,
        tags: tags.split(",").map(t => t.trim()).filter(Boolean),
        visibilityCollegeId: user.collegeId || null,
      });

      setTitle("");
      setDescription("");
      setFundNeeded("");
      setTags("");
      setShowForm(false);
      await loadProjects();
      alert("✅ Project posted successfully!");
    } catch (error) {
      console.error("Error creating project:", error);
      if (error.message === "AI moderation failed") {
        alert("AI moderation service is temporarily unavailable. Please try again or disable AI check.");
      } else {
        alert("Failed to create project. Please try again.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  /* ---------- TOGGLE VOTE (UP/DOWN) ---------- */
  const handleVote = async (projectId, value) => {
    if (!user) return;

    // Optimistic UI update
    setProjects((prev) =>
      prev.map((project) => {
        if (project.id !== projectId) return project;

        const previousVote = project.userVote || 0;
        let newUpvotes = project.upvoteCount || 0;
        let newDownvotes = project.downvoteCount || 0;
        let newUserVote = value;

        if (previousVote === 0) {
          if (value === 1) newUpvotes++;
          else newDownvotes++;
        } else if (previousVote === value) {
          if (value === 1) newUpvotes = Math.max(0, newUpvotes - 1);
          else newDownvotes = Math.max(0, newDownvotes - 1);
          newUserVote = 0;
        } else {
          if (value === 1) {
            newUpvotes++;
            newDownvotes = Math.max(0, newDownvotes - 1);
          } else {
            newDownvotes++;
            newUpvotes = Math.max(0, newUpvotes - 1);
          }
        }

        return {
          ...project,
          upvoteCount: newUpvotes,
          downvoteCount: newDownvotes,
          userVote: newUserVote,
        };
      }).sort((a, b) => b.upvoteCount - a.upvoteCount)
    );

    try {
      await toggleVote(["projects", projectId], user.uid, value);
    } catch (error) {
      console.error("Error voting:", error);
      await loadProjects();
    }
  };

  /* ---------- FUND PROJECT ---------- */
  const handleFund = async (projectId, projectTitle) => {
    if (!user) return;

    const amount = prompt(
      `How much would you like to fund "${projectTitle}"? (₹)`
    );
    
    if (!amount || isNaN(amount) || Number(amount) <= 0) {
      alert("Please enter a valid amount.");
      return;
    }

    try {
      await fundProject(
        projectId,
        user.uid,
        Number(amount),
        user.fullName || "Anonymous Alumni"
      );
      await loadProjects();
      alert(`Successfully funded ₹${amount}!`);
    } catch (error) {
      console.error("Error funding project:", error);
      alert("Failed to fund project. Please try again.");
    }
  };

  /* ---------- MENTOR PROJECT ---------- */
  const handleMentor = async (projectId, projectTitle) => {
    if (!user) return;

    const confirmed = confirm(
      `Do you want to become a mentor for "${projectTitle}"?`
    );

    if (!confirmed) return;

    try {
      await mentorProject(
        projectId,
        user.uid,
        user.fullName || "Anonymous Alumni"
      );
      await loadProjects();
      alert("You are now mentoring this project!");
    } catch (error) {
      console.error("Error mentoring project:", error);
      alert("Failed to offer mentorship. Please try again.");
    }
  };

  if (loading) {
    return <div style={styles.loading}>Loading projects...</div>;
  }

  const role = user?.role || "student";

  return (
    <div style={styles.page}>
      {/* HEADER */}
      <div style={styles.header}>
        <div>
          <h3 style={styles.heading}>Projects</h3>
          <p style={styles.subtitle}>
            {role === "student" 
              ? "Share your ideas and get funding from alumni"
              : "Support and mentor student innovations"}
          </p>
        </div>

        {role === "student" && (
          <button
            style={styles.plusButton}
            onClick={() => setShowForm(!showForm)}
          >
            <Plus size={20} />
          </button>
        )}
      </div>

      <div style={styles.divider} />

      {/* POST FORM */}
      {role === "student" && showForm && (
        <div style={styles.form}>
          <h4 style={styles.formTitle}>Create New Project</h4>
          
          <input
            style={styles.input}
            placeholder="Project title *"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />

          <textarea
            style={{ ...styles.input, height: "120px", resize: "vertical" }}
            placeholder="Project description and goals... *"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
          />

          <input
            style={styles.input}
            type="number"
            placeholder="Funds needed (₹) *"
            value={fundNeeded}
            onChange={(e) => setFundNeeded(e.target.value)}
            min="0"
            required
          />

          <input
            style={styles.input}
            placeholder="Tags (comma separated, e.g., AI, IoT, Web)"
            value={tags}
            onChange={(e) => setTags(e.target.value)}
          />

          {/* ✅ AI CHECK TOGGLE */}
          <div style={styles.aiCheckContainer}>
            <label style={styles.aiCheckLabel}>
              <input
                type="checkbox"
                checked={aiCheck}
                onChange={(e) => setAiCheck(e.target.checked)}
                style={styles.checkbox}
              />
              <Sparkles size={14} style={{ marginLeft: "8px", marginRight: "6px" }} />
              <span>AI Project Validation (Recommended)</span>
            </label>
            <p style={styles.aiCheckHint}>
              Ensures your project is legitimate and has reasonable funding requirements
            </p>
          </div>

          <button 
            style={{
              ...styles.postButton,
              opacity: isSubmitting ? 0.6 : 1,
              cursor: isSubmitting ? "not-allowed" : "pointer"
            }}
            onClick={handlePost}
            disabled={isSubmitting}
          >
            {isSubmitting ? "Validating & Posting..." : "Post Project"}
          </button>
        </div>
      )}

      {/* PROJECT GRID */}
      <div style={styles.grid}>
        {projects.length === 0 ? (
          <div style={styles.emptyState}>
            <p>No projects yet. {role === "student" && "Be the first to post!"}</p>
          </div>
        ) : (
          projects.map((project) => {
            const fundingPercentage = Math.min(
              100,
              ((project.totalFunded || 0) / project.fundNeeded) * 100
            );

            return (
              <div key={project.id} style={styles.card}>
                <div style={styles.cardHeader}>
                  <h3 style={styles.cardTitle}>{project.title}</h3>
                  
                  {/* Tags */}
                  {project.tags && project.tags.length > 0 && (
                    <div style={styles.tagRow}>
                      {project.tags.map((tag, idx) => (
                        <span key={idx} style={styles.tag}>
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <p style={styles.cardDesc}>{project.description}</p>

                {/* Funding Progress */}
                <div style={styles.fundingSection}>
                  <div style={styles.fundingHeader}>
                    <span style={styles.fundLabel}>
                      <IndianRupee size={14} /> Funding
                    </span>
                    <span style={styles.fundAmount}>
                      ₹{project.totalFunded || 0} / ₹{project.fundNeeded}
                    </span>
                  </div>
                  <div style={styles.progressBar}>
                    <div 
                      style={{
                        ...styles.progressFill,
                        width: `${fundingPercentage}%`
                      }}
                    />
                  </div>
                </div>

                {/* Mentorship Status */}
                {project.mentorshipStatus === "mentored" && (
                  <div style={styles.mentorBadge}>
                    <Users size={14} />
                    <span>Mentored by {project.mentorName}</span>
                  </div>
                )}

                {/* UP/DOWN VOTE BUTTONS */}
                <div style={styles.voteRow}>
                  <button
                    style={{
                      ...styles.voteButton,
                      backgroundColor: project.userVote === 1 ? "#065f46" : "#064e3b",
                      borderColor: project.userVote === 1 ? "#10b981" : "#1f3a32",
                    }}
                    onClick={() => handleVote(project.id, 1)}
                  >
                    <ThumbsUp size={16} />
                    <span>{project.upvoteCount || 0}</span>
                  </button>

                  <button
                    style={{
                      ...styles.voteButton,
                      backgroundColor: project.userVote === -1 ? "#7f1d1d" : "#064e3b",
                      borderColor: project.userVote === -1 ? "#ef4444" : "#1f3a32",
                      color: project.userVote === -1 ? "#fca5a5" : "#6ee7b7",
                    }}
                    onClick={() => handleVote(project.id, -1)}
                  >
                    <ThumbsDown size={16} />
                    <span>{project.downvoteCount || 0}</span>
                  </button>
                </div>

                {/* ALUMNI ACTIONS */}
                {role === "alumni" && (
                  <div style={styles.actionRow}>
                    <button
                      style={{
                        ...styles.fundButton,
                        opacity: project.fundingStatus === "funded" ? 0.5 : 1,
                        cursor: project.fundingStatus === "funded" ? "not-allowed" : "pointer"
                      }}
                      onClick={() => handleFund(project.id, project.title)}
                      disabled={project.fundingStatus === "funded"}
                    >
                      {project.fundingStatus === "funded" 
                        ? "Fully Funded" 
                        : "Provide Fund"}
                    </button>
                    <button
                      style={{
                        ...styles.mentorButton,
                        opacity: project.mentorshipStatus === "mentored" ? 0.5 : 1,
                        cursor: project.mentorshipStatus === "mentored" ? "not-allowed" : "pointer"
                      }}
                      onClick={() => handleMentor(project.id, project.title)}
                      disabled={project.mentorshipStatus === "mentored"}
                    >
                      {project.mentorshipStatus === "mentored"
                        ? "Mentored"
                        : "Mentor"}
                    </button>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

/* ---------- STYLES ---------- */

const styles = {
  page: {
    minHeight: "100vh",
    backgroundColor: "#05110e",
    padding: "32px",
    color: "white",
    fontFamily: "Arial, sans-serif",
  },

  loading: {
    minHeight: "100vh",
    backgroundColor: "#05110e",
    color: "#6ee7b7",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },

  header: {
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "space-between",
  },

  heading: {
    fontSize: "28px",
    fontWeight: "800",
    marginBottom: "4px",
  },

  subtitle: {
    fontSize: "14px",
    color: "#9ca3af",
  },

  divider: {
    height: "1px",
    backgroundColor: "#1f3a32",
    margin: "20px 0 32px",
  },

  plusButton: {
    backgroundColor: "#10b981",
    border: "none",
    color: "#05110e",
    width: "44px",
    height: "44px",
    borderRadius: "50%",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0 4px 12px rgba(16, 185, 129, 0.3)",
  },

  form: {
    maxWidth: "600px",
    backgroundColor: "#0f2a23",
    padding: "24px",
    borderRadius: "16px",
    border: "1px solid #1f3a32",
    marginBottom: "40px",
  },

  formTitle: {
    fontSize: "18px",
    fontWeight: "700",
    marginBottom: "16px",
    color: "#6ee7b7",
  },

  input: {
    width: "100%",
    padding: "12px",
    marginBottom: "12px",
    borderRadius: "10px",
    border: "1px solid #1f3a32",
    backgroundColor: "#05110e",
    color: "white",
    fontSize: "14px",
  },

  // ✅ NEW: AI Check Styles
  aiCheckContainer: {
    marginBottom: "16px",
    padding: "12px",
    backgroundColor: "#064e3b",
    borderRadius: "10px",
    border: "1px solid #10b981",
  },

  aiCheckLabel: {
    display: "flex",
    alignItems: "center",
    fontSize: "13px",
    color: "#6ee7b7",
    fontWeight: "600",
    cursor: "pointer",
  },

  checkbox: {
    width: "16px",
    height: "16px",
    accentColor: "#10b981",
    cursor: "pointer",
  },

  aiCheckHint: {
    fontSize: "11px",
    color: "#9ca3af",
    marginTop: "6px",
    marginLeft: "24px",
  },

  postButton: {
    backgroundColor: "#10b981",
    border: "none",
    padding: "12px",
    width: "100%",
    borderRadius: "999px",
    fontWeight: "700",
    cursor: "pointer",
    color: "#05110e",
    fontSize: "14px",
  },

  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
    gap: "24px",
  },

  emptyState: {
    gridColumn: "1 / -1",
    textAlign: "center",
    padding: "60px 20px",
    color: "#9ca3af",
  },

  card: {
    backgroundColor: "#0f2a23",
    borderRadius: "16px",
    padding: "20px",
    border: "1px solid #1f3a32",
    transition: "border-color 0.3s",
  },

  cardHeader: {
    marginBottom: "12px",
  },

  cardTitle: {
    fontSize: "18px",
    fontWeight: "700",
    marginBottom: "8px",
    color: "#fff",
  },

  tagRow: {
    display: "flex",
    flexWrap: "wrap",
    gap: "6px",
    marginBottom: "8px",
  },

  tag: {
    fontSize: "10px",
    padding: "4px 8px",
    backgroundColor: "#10b981",
    color: "#05110e",
    borderRadius: "999px",
    fontWeight: "600",
  },

  cardDesc: {
    fontSize: "13px",
    color: "#cbd5e1",
    marginBottom: "16px",
    lineHeight: "1.5",
  },

  fundingSection: {
    marginBottom: "12px",
  },

  fundingHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "8px",
  },

  fundLabel: {
    fontSize: "12px",
    color: "#9ca3af",
    display: "flex",
    alignItems: "center",
    gap: "4px",
  },

  fundAmount: {
    fontSize: "13px",
    color: "#6ee7b7",
    fontWeight: "700",
  },

  progressBar: {
    width: "100%",
    height: "8px",
    backgroundColor: "#064e3b",
    borderRadius: "999px",
    overflow: "hidden",
  },

  progressFill: {
    height: "100%",
    backgroundColor: "#10b981",
    borderRadius: "999px",
    transition: "width 0.3s",
  },

  mentorBadge: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    fontSize: "12px",
    color: "#6ee7b7",
    marginBottom: "12px",
    padding: "6px 10px",
    backgroundColor: "#064e3b",
    borderRadius: "999px",
    width: "fit-content",
  },

  voteRow: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    marginBottom: "12px",
  },

  voteButton: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    border: "2px solid",
    borderRadius: "999px",
    padding: "8px 16px",
    fontSize: "13px",
    cursor: "pointer",
    fontWeight: "600",
    transition: "all 0.3s",
    color: "#6ee7b7",
  },

  actionRow: {
    display: "flex",
    gap: "10px",
  },

  fundButton: {
    flex: 1,
    backgroundColor: "#10b981",
    border: "none",
    borderRadius: "999px",
    padding: "10px",
    fontSize: "13px",
    fontWeight: "700",
    cursor: "pointer",
    color: "#05110e",
  },

  mentorButton: {
    flex: 1,
    backgroundColor: "transparent",
    border: "1px solid #1f3a32",
    borderRadius: "999px",
    padding: "10px",
    fontSize: "13px",
    cursor: "pointer",
    color: "#cbd5e1",
    fontWeight: "600",
  },
};
