// src/pages/StudentProfile.jsx
import React, { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import "./Alumniprofile.css"; // Using same CSS as Alumni
import { auth, saveUserProfile } from "../../firebase/auth";

const baseColleges = [
  "Indian Institute of Technology Bombay",
  "Indian Institute of Technology Delhi",
  "Indian Institute of Technology Madras",
  "University of Delhi",
  "Anna University",
  "Vellore Institute of Technology",
  "SRM Institute of Science and Technology",
];

export default function StudentProfile() {
  const { state } = useLocation();
  const navigate = useNavigate();
  // We can default to "student", but allow override if passed via state
  const role = state?.userType || "student"; 

  const [errors, setErrors] = useState({});
  const [colleges, setColleges] = useState(baseColleges);
  const [showCustomCollege, setShowCustomCollege] = useState(false);
  const [customCollege, setCustomCollege] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const [form, setForm] = useState({
    fullName: "",
    phone: "",
    collegeName: "",
    collegeLocation: "",
    branch: "",
    currentYear: "",
    skills: "",
    interests: "",
    bio: "",
    dob: "",
    graduationYear: "",
    educationTrack: "",
  });

  const lettersOnly = (v) => v.replace(/[^a-zA-Z\s.,]/g, "");
  const yearOnly = (v) => v.replace(/\D/g, "").slice(0, 4);
  const phoneOnly = (v) => v.replace(/\D/g, "").slice(0, 10);

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (["fullName", "collegeLocation", "branch"].includes(name)) {
      setForm((prev) => ({ ...prev, [name]: lettersOnly(value) }));
    } else if (name === "graduationYear") {
      setForm((prev) => ({ ...prev, [name]: yearOnly(value) }));
    } else if (name === "currentYear") {
      // Allow only 1 digit for current year (e.g., 1, 2, 3, 4)
      setForm((prev) => ({ ...prev, [name]: value.replace(/\D/g, "").slice(0, 1) }));
    } else if (name === "phone") {
      setForm((prev) => ({ ...prev, [name]: phoneOnly(value) }));
    } else if (name === "collegeName") {
      if (value === "__add_new__") {
        setShowCustomCollege(true);
        setForm((prev) => ({ ...prev, collegeName: "" }));
      } else {
        setShowCustomCollege(false);
        setForm((prev) => ({ ...prev, collegeName: value }));
      }
    } else {
      setForm((prev) => ({ ...prev, [name]: value }));
    }
  };

  const validate = () => {
    const e = {};
    const currentYearNow = new Date().getFullYear();

    if (!form.fullName.trim()) e.fullName = "Required";
    if (form.phone.length !== 10) e.phone = "Enter valid 10-digit number";
    
    // College validation
    if ((!form.collegeName || !form.collegeName.trim()) && !customCollege.trim())
      e.collegeName = "Required";
      
    if (!form.collegeLocation.trim()) e.collegeLocation = "Required";
    if (!form.branch.trim()) e.branch = "Required";
    if (!form.currentYear) e.currentYear = "Enter your current year";
    if (!form.skills.trim()) e.skills = "Mention at least one skill";
    if (!form.interests.trim()) e.interests = "Mention at least one interest";
    if (!form.bio.trim()) e.bio = "Required";
    if (!form.dob) e.dob = "Required";
    if (!form.educationTrack) e.educationTrack = "Select education track";

    const grad = Number(form.graduationYear);
    if (form.graduationYear.length !== 4 || isNaN(grad)) {
      e.graduationYear = "Enter 4-digit year";
    } 
    // Relaxed validation slightly to allow recent grads or future grads
    else if (grad <= currentYearNow - 7 || grad >= currentYearNow + 7) {
      e.graduationYear = `Year seems invalid`; 
    }

    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setIsLoading(true);

    try {
      const user = auth.currentUser;
      if (!user) {
        throw new Error("You are not logged in. Please sign in again.");
      }

      let finalCollegeName = form.collegeName;
      if (showCustomCollege && customCollege.trim()) {
        finalCollegeName = customCollege.trim();
        // Add new college to local list (optional UX improvement)
        setColleges((prev) =>
          prev.includes(finalCollegeName) ? prev : [...prev, finalCollegeName]
        );
      }

      // 1. Construct the data EXACTLY like Alumni profile
      const profileData = {
        uid: user.uid, // <--- CRITICAL FIX: Include UID in the data
        role,
        fullName: form.fullName.trim(),
        phone: form.phone,
        collegeName: finalCollegeName,
        collegeLocation: form.collegeLocation.trim(),
        branch: form.branch.trim(),
        currentYear: form.currentYear,
        skills: form.skills.trim(),
        interests: form.interests.trim(),
        bio: form.bio.trim(),
        dob: form.dob,
        graduationYear: form.graduationYear,
        educationTrack: form.educationTrack,
        profileCompleted: true,
        updatedAt: new Date().toISOString(),
      };

      console.log("Saving Student Profile:", profileData); // Debug log

      // 2. Save to Firestore
      await saveUserProfile(user.uid, profileData);
      
      // 3. Update Local Storage
      localStorage.setItem("hasProfile_student", "true");
      
      alert("Profile saved successfully");
      
      // 4. Navigate
      navigate("/dashboard", {
        state: {
          fullName: form.fullName,
          role,
          collegeName: finalCollegeName,
        },
      });

    } catch (error) {
      console.error("Error saving profile:", error);
      // Show the ACTUAL error message
      alert(`Error saving profile: ${error.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="profile-wrapper">
      <form className="profile-card" onSubmit={handleSubmit}>
        <h1 className="main-title">Student Profile</h1>

        {/* BASIC + COLLEGE DETAILS */}
        <div className="grid-2">
          <div>
            <label>Full Name</label>
            <input
              className="input small"
              name="fullName"
              value={form.fullName}
              onChange={handleChange}
            />
            {errors.fullName && <p className="error">{errors.fullName}</p>}
          </div>

          <div>
            <label>Phone Number</label>
            <input
              className="input small"
              name="phone"
              value={form.phone}
              onChange={handleChange}
            />
            {errors.phone && <p className="error">{errors.phone}</p>}
          </div>

          <div>
            <label>College</label>
            <select
              name="collegeName"
              className="input small select-green"
              value={form.collegeName || (showCustomCollege ? "__add_new__" : "")}
              onChange={handleChange}
            >
              <option value="">Select college</option>
              {colleges.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
              <option value="__add_new__">+ Add new college</option>
            </select>
            {errors.collegeName && <p className="error">{errors.collegeName}</p>}
            {showCustomCollege && (
              <input
                className="input small"
                placeholder="Enter your college name"
                value={customCollege}
                onChange={(e) => setCustomCollege(e.target.value)}
              />
            )}
          </div>

          <div>
            <label>College Location</label>
            <input
              className="input small"
              name="collegeLocation"
              value={form.collegeLocation}
              onChange={handleChange}
            />
            {errors.collegeLocation && (
              <p className="error">{errors.collegeLocation}</p>
            )}
          </div>

          <div>
            <label>Branch / Major</label>
            <input
              className="input small"
              name="branch"
              value={form.branch}
              onChange={handleChange}
            />
            {errors.branch && <p className="error">{errors.branch}</p>}
          </div>

          <div>
            <label>Current Year</label>
            <input
              className="input small"
              name="currentYear"
              placeholder="1 / 2 / 3 / 4"
              value={form.currentYear}
              onChange={handleChange}
            />
            {errors.currentYear && (
              <p className="error">{errors.currentYear}</p>
            )}
          </div>
        </div>

        <label>Top Skills</label>
        <input
          className="input small"
          name="skills"
          placeholder="React, Java, Data Structures..."
          value={form.skills}
          onChange={handleChange}
        />
        {errors.skills && <p className="error">{errors.skills}</p>}

        <label>Areas of Interest</label>
        <input
          className="input small"
          name="interests"
          placeholder="Backend, ML, Product Management..."
          value={form.interests}
          onChange={handleChange}
        />
        {errors.interests && <p className="error">{errors.interests}</p>}

        <label>Short Bio</label>
        <textarea
          className="input textarea small"
          name="bio"
          placeholder="What are you looking for? (internships, mentorship, projects...)"
          value={form.bio}
          onChange={handleChange}
        />
        {errors.bio && <p className="error">{errors.bio}</p>}

        <div className="grid-2">
          <div>
            <label>Date of Birth</label>
            <input
              type="date"
              className="input small"
              name="dob"
              value={form.dob}
              onChange={handleChange}
            />
            {errors.dob && <p className="error">{errors.dob}</p>}
          </div>

          <div>
            <label>Graduation Year</label>
            <input
              className="input small"
              name="graduationYear"
              placeholder="YYYY"
              value={form.graduationYear}
              onChange={handleChange}
            />
            {errors.graduationYear && (
              <p className="error">{errors.graduationYear}</p>
            )}
          </div>
        </div>

        <label>Education Track</label>
        <select
          name="educationTrack"
          className="input small select-green"
          value={form.educationTrack}
          onChange={handleChange}
        >
          <option value="">Select track</option>
          <option value="engineering">Engineering / Tech</option>
          <option value="law">Law</option>
          <option value="arts">Arts</option>
          <option value="medico">Medico</option>
        </select>
        {errors.educationTrack && (
          <p className="error">{errors.educationTrack}</p>
        )}

        <button className="submit-btn" disabled={isLoading}>
          {isLoading ? "Saving..." : "Save Profile"} <ArrowRight size={18} />
        </button>
      </form>
    </div>
  );
}