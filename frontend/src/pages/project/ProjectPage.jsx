import React, { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth, userDetails } from "../../firebase/auth";
import { Plus } from "lucide-react";

export default function ProjectPage() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  const [projects, setProjects] = useState([
    {
      id: 1,
      title: "AI Attendance System",
      description: "Face recognition based attendance system using ML",
      fundNeeded: 15000,
      author: "Student A",
      upvotes: 12,
      upvotedBy: ["u1", "u2"],
    },
    {
      id: 2,
      title: "Smart Waste Manager",
      description: "IoT-based waste segregation and monitoring",
      fundNeeded: 20000,
      author: "Student B",
      upvotes: 8,
      upvotedBy: [],
    },
    {
      id: 3,
      title: "Campus Navigation App",
      description: "Indoor navigation app for college campuses",
      fundNeeded: 12000,
      author: "Student C",
      upvotes: 5,
      upvotedBy: [],
    },
  ]);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [fundNeeded, setFundNeeded] = useState("");

  /* ---------- AUTH ---------- */
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        const data = await userDetails(firebaseUser.uid);
        setUser({ ...data, uid: firebaseUser.uid });
      }
      setLoading(false);
    });
    return () => unsub();
  }, []);

  /* ---------- POST PROJECT ---------- */
  const handlePost = () => {
    if (!title || !description || !fundNeeded) return;

    setProjects((prev) =>
      [
        {
          id: Date.now(),
          title,
          description,
          fundNeeded,
          author: user?.fullName || "Student",
          upvotes: 0,
          upvotedBy: [],
        },
        ...prev,
      ].sort((a, b) => b.upvotes - a.upvotes)
    );

    setTitle("");
    setDescription("");
    setFundNeeded("");
    setShowForm(false);
  };

  /* ---------- TOGGLE UPVOTE (UNDO ALLOWED) ---------- */
  const handleUpvote = (projectId) => {
    if (!user) return;

    setProjects((prev) =>
      prev
        .map((project) => {
          if (project.id !== projectId) return project;

          // 🔁 If already upvoted → UNDO
          if (project.upvotedBy.includes(user.uid)) {
            return {
              ...project,
              upvotes: project.upvotes - 1,
              upvotedBy: project.upvotedBy.filter(
                (uid) => uid !== user.uid
              ),
            };
          }

          // ✅ Else → UPVOTE
          return {
            ...project,
            upvotes: project.upvotes + 1,
            upvotedBy: [...project.upvotedBy, user.uid],
          };
        })
        .sort((a, b) => b.upvotes - a.upvotes)
    );
  };

  if (loading) {
    return <div style={styles.loading}>Loading projects...</div>;
  }

  const role = user?.role || "student";

  return (
    <div style={styles.page}>
      {/* HEADER */}
      <div style={styles.header}>
        <h3 style={styles.heading}>Projects</h3>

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
          <input
            style={styles.input}
            placeholder="Project title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />

          <textarea
            style={{ ...styles.input, height: "80px" }}
            placeholder="Project description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />

          <input
            style={styles.input}
            type="number"
            placeholder="Funds needed (₹)"
            value={fundNeeded}
            onChange={(e) => setFundNeeded(e.target.value)}
          />

          <button style={styles.postButton} onClick={handlePost}>
            Post Project
          </button>
        </div>
      )}

      {/* PROJECT GRID */}
      <div style={styles.grid}>
        {projects.map((project) => {
          const alreadyVoted = project.upvotedBy.includes(user.uid);

          return (
            <div key={project.id} style={styles.card}>
              <h3 style={styles.cardTitle}>{project.title}</h3>

              <p style={styles.cardDesc}>{project.description}</p>

              <p style={styles.fund}>
                Funds needed: ₹{project.fundNeeded}
              </p>

              <p style={styles.author}>By {project.author}</p>

              {/* UPVOTE */}
              <div style={styles.voteRow}>
                <button
                  style={{
                    ...styles.upvoteButton,
                    backgroundColor: alreadyVoted ? "#065f46" : "#064e3b",
                  }}
                  onClick={() => handleUpvote(project.id)}
                >
                  👍 {alreadyVoted ? "Upvoted" : "Upvote"}
                </button>

                <span style={styles.voteCount}>{project.upvotes}</span>
              </div>

              {role === "alumni" && (
                <div style={styles.actionRow}>
                  <button style={styles.fundButton}>Provide Fund</button>
                  <button style={styles.mentorButton}>Mentor</button>
                </div>
              )}
            </div>
          );
        })}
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
    alignItems: "center",
    justifyContent: "space-between",
  },

  heading: {
    fontSize: "25px",
    fontWeight: "800",
  },

  divider: {
    height: "1px",
    backgroundColor: "#1f3a32",
    margin: "16px 0 32px",
  },

  plusButton: {
    backgroundColor: "#10b981",
    border: "none",
    color: "#05110e",
    width: "42px",
    height: "42px",
    borderRadius: "50%",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },

  form: {
    maxWidth: "500px",
    backgroundColor: "#0f2a23",
    padding: "20px",
    borderRadius: "16px",
    border: "1px solid #1f3a32",
    marginBottom: "40px",
  },

  input: {
    width: "100%",
    padding: "12px",
    marginBottom: "12px",
    borderRadius: "10px",
    border: "1px solid #1f3a32",
    backgroundColor: "#05110e",
    color: "white",
  },

  postButton: {
    backgroundColor: "#10b981",
    border: "none",
    padding: "10px",
    width: "100%",
    borderRadius: "999px",
    fontWeight: "700",
    cursor: "pointer",
    color: "#05110e",
  },

  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: "20px",
  },

  card: {
    backgroundColor: "#0f2a23",
    borderRadius: "16px",
    padding: "16px",
    border: "1px solid #1f3a32",
  },

  cardTitle: {
    fontSize: "16px",
    fontWeight: "700",
    marginBottom: "6px",
  },

  cardDesc: {
    fontSize: "13px",
    color: "#9ca3af",
    marginBottom: "8px",
  },

  fund: {
    fontSize: "13px",
    color: "#6ee7b7",
    marginBottom: "6px",
  },

  author: {
    fontSize: "12px",
    color: "#9ca3af",
    marginBottom: "10px",
  },

  voteRow: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    marginBottom: "10px",
  },

  upvoteButton: {
    border: "1px solid #10b981",
    color: "#6ee7b7",
    borderRadius: "999px",
    padding: "6px 12px",
    fontSize: "12px",
    cursor: "pointer",
  },

  voteCount: {
    fontSize: "13px",
    fontWeight: "700",
    color: "#6ee7b7",
  },

  actionRow: {
    display: "flex",
    gap: "8px",
  },

  fundButton: {
    flex: 1,
    backgroundColor: "#10b981",
    border: "none",
    borderRadius: "999px",
    padding: "6px",
    fontSize: "12px",
    fontWeight: "700",
    cursor: "pointer",
    color: "#05110e",
  },

  mentorButton: {
    flex: 1,
    backgroundColor: "transparent",
    border: "1px solid #1f3a32",
    borderRadius: "999px",
    padding: "6px",
    fontSize: "12px",
    cursor: "pointer",
    color: "#cbd5e1",
  },
};
