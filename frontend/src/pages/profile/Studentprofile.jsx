// src/pages/StudentProfile.jsx
import React, { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import "./Alumniprofile.css";

// Dummy college dropdown for now
const colleges = [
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
  const role = "student"; // fixed

  const [errors, setErrors] = useState({});

  const [form, setForm] = useState({
    fullName: "",
    phone: "",
    collegeName: "",
    collegeLocation: "",
    branch: "",
    currentYear: "", // 1/2/3/4
    skills: "",
    interests: "",
    bio: "",
    dob: "",
    graduationYear: "",
  });

  const lettersOnly = (v) => v.replace(/[^a-zA-Z\s.,]/g, "");
  const yearOnly = (v) => v.replace(/\D/g, "").slice(0, 4);
  const phoneOnly = (v) => v.replace(/\D/g, "").slice(0, 10);

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (["fullName", "collegeLocation", "branch"].includes(name)) {
      setForm({ ...form, [name]: lettersOnly(value) });
    } else if (name === "graduationYear") {
      setForm({ ...form, [name]: yearOnly(value) });
    } else if (name === "currentYear") {
      setForm({ ...form, [name]: value.replace(/\D/g, "").slice(0, 1) });
    } else if (name === "phone") {
      setForm({ ...form, [name]: phoneOnly(value) });
    } else if (name === "collegeName") {
      // from dropdown
      setForm({ ...form, collegeName: value });
    } else {
      setForm({ ...form, [name]: value });
    }
  };

  const validate = () => {
    const e = {};
    const currentYearNow = new Date().getFullYear();

    if (!form.fullName) e.fullName = "Required";
    if (form.phone.length !== 10) e.phone = "Enter valid 10-digit number";
    if (!form.collegeName) e.collegeName = "Required";
    if (!form.collegeLocation) e.collegeLocation = "Required";
    if (!form.branch) e.branch = "Required";
    if (!form.currentYear) e.currentYear = "Enter your current year";
    if (!form.skills) e.skills = "Mention at least one skill";
    if (!form.interests) e.interests = "Mention at least one interest";
    if (!form.bio) e.bio = "Required";
    if (!form.dob) e.dob = "Required";

    const grad = Number(form.graduationYear);
    if (form.graduationYear.length !== 4 || isNaN(grad)) {
      e.graduationYear = "Enter 4-digit year";
    } else if (grad <= currentYearNow - 6 || grad >= currentYearNow + 7) {
      e.graduationYear = `Year must be between ${currentYearNow - 6} and ${
        currentYearNow + 6
      }`;
    }

    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    localStorage.setItem("hasProfile_student", "true");

    alert("Profile saved successfully");

    navigate("/dashboard", {
      state: {
        fullName: form.fullName,
        role: role,
        collegeName: form.collegeName,
      },
    });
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
              onChange={handleChange}
            />
            {errors.fullName && <p className="error">{errors.fullName}</p>}
          </div>

          <div>
            <label>Phone Number</label>
            <input
              className="input small"
              name="phone"
              onChange={handleChange}
            />
            {errors.phone && <p className="error">{errors.phone}</p>}
          </div>

          <div>
            <label>College</label>
            <select
              name="collegeName"
              className="input small select-green"
              value={form.collegeName}
              onChange={handleChange}
            >
              <option value="">Select college</option>
              {colleges.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            {errors.collegeName && (
              <p className="error">{errors.collegeName}</p>
            )}
          </div>

          <div>
            <label>College Location</label>
            <input
              className="input small"
              name="collegeLocation"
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
          onChange={handleChange}
        />
        {errors.skills && <p className="error">{errors.skills}</p>}

        <label>Areas of Interest</label>
        <input
          className="input small"
          name="interests"
          placeholder="Backend, ML, Product Management..."
          onChange={handleChange}
        />
        {errors.interests && <p className="error">{errors.interests}</p>}

        <label>Short Bio</label>
        <textarea
          className="input textarea small"
          name="bio"
          placeholder="What are you looking for? (internships, mentorship, projects...)"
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
              onChange={handleChange}
            />
            {errors.graduationYear && (
              <p className="error">{errors.graduationYear}</p>
            )}
          </div>
        </div>

        <button className="submit-btn">
          Save Profile <ArrowRight size={18} />
        </button>
      </form>
    </div>
  );
}
