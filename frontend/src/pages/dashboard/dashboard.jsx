import React, { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth, userDetails } from "../../firebase/auth";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faAddressBook } from "@fortawesome/free-solid-svg-icons";


export default function Dashboard() {           //User data being printed here! Kindly add the frontend part :)

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        const data = await userDetails(firebaseUser.uid);
        setUser(data);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  if (loading) {
    return <p style={{ color: "white" }}>Loading...</p>;
  }

  const fullName = user?.fullName || "User1";
  const role = user?.role || "student";
  const collegeName = user?.collegeName || "";





  return (
    <div
      style={{
        minHeight: "100vh",
        backgroundColor: "#05110e",
        color: "white",
        fontFamily: "Arial, sans-serif",
      }}
    >
      {/* TOP BAR */}
      <div
        style={{
          height: "72px",
          backgroundColor: "#0a1f1a",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 40px",
          borderBottom: "1px solid #1f3a32",
        }}
      >
        {/* LOGO — SAME AS SIGNUP */}
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <div
            style={{
              width: "40px",
              height: "40px",
              background: "linear-gradient(135deg, #4ade80, #10b981)",
              borderRadius: "12px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "0 0 12px rgba(74, 222, 128, 0.35)",
            }}
          >
            <FontAwesomeIcon
              icon={faAddressBook}
              style={{
                color: "#05110e",
                fontSize: "18px",
              }}
            />
          </div>

          <span
            style={{
              fontSize: "20px",
              fontWeight: "800",
              color: "white",
            }}
          >
            CollegeConnect
          </span>
        </div>

        {/* USER INFO */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "12px",
            textAlign: "right",
          }}
        >
          {/* profile circle */}
          <div
            style={{
              width: "36px",
              height: "36px",
              borderRadius: "50%",
              backgroundColor: "#1f3a32",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontWeight: "700",
            }}
          >
            {fullName.charAt(0).toUpperCase()}
          </div>

          <div>
            <p style={{ fontWeight: "700", fontSize: "14px" }}>
              {fullName}
            </p>
            <p style={{ fontSize: "12px", color: "#9ca3af" }}>
              {role === "student" ? "Student" : "Alumni"}
              {collegeName && ` • ${collegeName}`}
            </p>
          </div>
        </div>
      </div>

      {/* MAIN CONTENT */}
      <div
        style={{
          padding: "40px",
          maxWidth: "900px",
          margin: "0 auto",
        }}
      >
        <h1
          style={{
            fontSize: "28px",
            fontWeight: "800",
            marginBottom: "10px",
          }}
        >
          Welcome, {fullName}
        </h1>

        <p
          style={{
            color: "#9ca3af",
            marginBottom: "32px",
            fontSize: "14px",
          }}
        >
          This is your college community dashboard. Posts, discussions,
          mentorship updates and opportunities will appear here.
        </p>

        {/* CATEGORY TABS */}
        <div
          style={{
            display: "flex",
            gap: "12px",
            marginBottom: "28px",
            flexWrap: "wrap",
          }}
        >
          {["All", "Placements", "Internships", "Higher Studies", "Projects"].map(
            (item) => (
              <button
                key={item}
                style={{
                  padding: "10px 16px",
                  borderRadius: "999px",
                  backgroundColor: "#0f2a23",
                  border: "1px solid #1f3a32",
                  color: "#cbd5e1",
                  cursor: "pointer",
                  fontWeight: "600",
                }}
              >
                {item}
              </button>
            )
          )}
        </div>

        {/* FEED CARD */}
        <div
          style={{
            backgroundColor: "#0f2a23",
            border: "1px solid #1f3a32",
            borderRadius: "16px",
            padding: "20px",
          }}
        >
          <h3 style={{ fontWeight: "700", marginBottom: "8px" }}>
            You’re inside your college community
          </h3>
          <p style={{ color: "#9ca3af", fontSize: "14px" }}>
            Students and alumni from your college will post insights,
            opportunities and discussions here.
          </p>
        </div>
      </div>
    </div>
  );
}
