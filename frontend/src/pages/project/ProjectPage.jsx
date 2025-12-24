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
    },
    {
      id: 2,
      title: "Smart Waste Manager",
      description: "IoT-based waste segregation and monitoring",
      fundNeeded: 20000,
      author: "Student B",
    },
    {
      id: 3,
      title: "Campus Navigation App",
      description: "Indoor navigation app for college campuses",
      fundNeeded: 12000,
      author: "Student C",
    },
    {
      id: 4,
      title: "Placement Tracker",
      description: "Track placements, stats and preparation tips",
      fundNeeded: 10000,
      author: "Student D",
    },
  ]);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [fundNeeded, setFundNeeded] = useState("");

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        const data = await userDetails(firebaseUser.uid);
        setUser(data);
      }
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const handlePost = () => {
    if (!title || !description || !fundNeeded) return;

    setProjects([
      {
        id: Date.now(),
        title,
        description,
        fundNeeded,
        author: user?.fullName || "Student",
      },
      ...projects,
    ]);

    setTitle("");
    setDescription("");
    setFundNeeded("");
    setShowForm(false);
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

      {/* POST FORM (STUDENTS ONLY) */}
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
        {projects.map((project) => (
          <div key={project.id} style={styles.card}>
            <h3 style={styles.cardTitle}>{project.title}</h3>

            <p style={styles.cardDesc}>{project.description}</p>

            <p style={styles.fund}>
              Funds needed: ₹{project.fundNeeded}
            </p>

            <p style={styles.author}>By {project.author}</p>

            {role === "alumni" && (
              <div style={styles.actionRow}>
                <button style={styles.fundButton}>Provide Fund</button>
                <button style={styles.mentorButton}>Mentor</button>
              </div>
            )}
          </div>
        ))}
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
    boxShadow: "0 0 15px rgba(16,185,129,0.4)",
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
    outline: "none",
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
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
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
