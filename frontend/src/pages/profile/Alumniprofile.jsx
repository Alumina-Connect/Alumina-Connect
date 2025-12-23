import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import "./Alumniprofile.css";
import { auth, saveUserProfile } from "../../firebase/auth";

const baseColleges = [
  "Indian Institute of Technology Bombay",
  "Indian Institute of Technology Delhi",
  "Indian Institute of Technology Madras",
  "University of Delhi",
  "Anna University",
];

const AlumniProfilePage = () => {
  const { state } = useLocation();
  const navigate = useNavigate();
  const role = state?.userType || "alumni";

  const [colleges, setColleges] = useState(baseColleges);
  const [showCustomCollege, setShowCustomCollege] = useState(false);
  const [customCollege, setCustomCollege] = useState("");

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    collegeName: "",
    graduationYear: "",
    degree: "",
    branch: "",
    currentStatus: "",
    company: "",
    jobTitle: "",
    companyLocation: "",
    higherCollege: "",
    higherCourse: "",
    higherLocation: "",
    bio: "",
    linkedIn: "",
    educationTrack: "", // NEW
  });

  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);

  const lettersOnly = (v) => v.replace(/[^a-zA-Z\s.,]/g, "");
  const yearOnly = (v) => v.replace(/\D/g, "").slice(0, 4);
  const phoneOnly = (v) => v.replace(/\D/g, "").slice(0, 10);

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (
      [
        "fullName",
        "degree",
        "branch",
        "company",
        "jobTitle",
        "companyLocation",
        "higherCollege",
        "higherCourse",
        "higherLocation",
      ].includes(name)
    ) {
      setForm((f) => ({ ...f, [name]: lettersOnly(value) }));
    } else if (name === "graduationYear") {
      setForm((f) => ({ ...f, [name]: yearOnly(value) }));
    } else if (name === "phone") {
      setForm((f) => ({ ...f, [name]: phoneOnly(value) }));
    } else if (name === "collegeName") {
      if (value === "__add_new__") {
        setShowCustomCollege(true);
        setForm((f) => ({ ...f, collegeName: "" }));
      } else {
        setShowCustomCollege(false);
        setForm((f) => ({ ...f, collegeName: value }));
      }
    } else {
      setForm((f) => ({ ...f, [name]: value }));
    }
  };

  const validate = () => {
    const e = {};
    const currentYear = new Date().getFullYear();

    if (!form.fullName) e.fullName = "Required";
    if (!form.email) e.email = "Required";
    if (form.phone.length !== 10) e.phone = "Enter valid 10‑digit number";

    if (!form.collegeName && !customCollege.trim()) {
      e.collegeName = "Select a college";
    }

    const grad = Number(form.graduationYear);
    if (form.graduationYear.length !== 4 || isNaN(grad)) {
      e.graduationYear = "Enter 4‑digit year";
    } else if (grad >= currentYear) {
      e.graduationYear = `Year must be less than ${currentYear}`;
    }

    if (!form.degree) e.degree = "Required";
    if (!form.branch) e.branch = "Required";
    if (!form.bio) e.bio = "Required";
    if (!form.currentStatus) e.currentStatus = "Select current status";

    if (!form.educationTrack) {
      e.educationTrack = "Select education track";
    }

    if (form.currentStatus === "working") {
      if (!form.company) e.company = "Required";
      if (!form.jobTitle) e.jobTitle = "Required";
      if (!form.companyLocation) e.companyLocation = "Required";
    }

    if (form.currentStatus === "higher") {
      if (!form.higherCourse) e.higherCourse = "Required";
      if (!form.higherCollege) e.higherCollege = "Required";
      if (!form.higherLocation) e.higherLocation = "Required";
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
        throw new Error("No authenticated user found. Please sign in again.");
      }

      let finalCollegeName = form.collegeName;
      if (showCustomCollege && customCollege.trim()) {
        finalCollegeName = customCollege.trim();
        setColleges((prev) =>
          prev.includes(finalCollegeName) ? prev : [...prev, finalCollegeName]
        );
      }

      const profileData = {
        ...form,
        collegeName: finalCollegeName,
        uid: user.uid,
        role: "alumni",
        profileCompleted: true,
        updatedAt: new Date().toISOString(),
      };

      await saveUserProfile(user.uid, profileData);
      localStorage.setItem("hasProfile_alumni", "true");

      alert("Profile saved successfully");
      navigate("/dashboard", {
        state: {
          fullName: form.fullName,
          role: role,
          collegeName: finalCollegeName,
        },
      });
    } catch (err) {
      console.error("Firestore Save Error:", err);
      alert(err.message || "Failed to save profile. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="profile-wrapper">
      <form className="profile-card" onSubmit={handleSubmit}>
        <h1 className="main-title">Alumni Profile</h1>

        {/* BASIC INFO */}
        <div className="grid-2">
          <div>
            <label>Full Name</label>
            <input
              name="fullName"
              value={form.fullName}
              className="input small"
              onChange={handleChange}
            />
            {errors.fullName && <p className="error">{errors.fullName}</p>}
          </div>
          <div>
            <label>Email</label>
            <input
              name="email"
              value={form.email}
              type="email"
              className="input small"
              onChange={handleChange}
            />
            {errors.email && <p className="error">{errors.email}</p>}
          </div>
          <div>
            <label>Phone Number</label>
            <input
              name="phone"
              value={form.phone}
              className="input small"
              onChange={handleChange}
            />
            {errors.phone && <p className="error">{errors.phone}</p>}
          </div>
          <div>
            <label>LinkedIn (optional)</label>
            <input
              name="linkedIn"
              value={form.linkedIn}
              className="input small"
              placeholder="https://linkedin.com/in/..."
              onChange={handleChange}
            />
          </div>
        </div>

        <div className="grid-2">
          <div>
            <label>College (UGC/AICTE)</label>
            <select
              name="collegeName"
              className="input small select-green"
              onChange={handleChange}
              value={form.collegeName || (showCustomCollege ? "__add_new__" : "")}
            >
              <option value="" disabled>
                Select college
              </option>
              {colleges.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
              <option value="__add_new__">+ Add new college</option>
            </select>
            {errors.collegeName && (
              <p className="error">{errors.collegeName}</p>
            )}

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
            <label>Graduation Year</label>
            <input
              name="graduationYear"
              value={form.graduationYear}
              placeholder="YYYY"
              className="input small"
              onChange={handleChange}
            />
            {errors.graduationYear && (
              <p className="error">{errors.graduationYear}</p>
            )}
          </div>

          <div>
            <label>Degree</label>
            <input
              name="degree"
              value={form.degree}
              className="input small"
              placeholder="B.Tech, B.Sc, MBA..."
              onChange={handleChange}
            />
            {errors.degree && <p className="error">{errors.degree}</p>}
          </div>

          <div>
            <label>Branch / Major</label>
            <input
              name="branch"
              value={form.branch}
              className="input small"
              placeholder="CSE, ECE, Mechanical..."
              onChange={handleChange}
            />
            {errors.branch && <p className="error">{errors.branch}</p>}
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

        <label>Current Status</label>
        <select
          name="currentStatus"
          className="input small select-green"
          onChange={handleChange}
          value={form.currentStatus}
        >
          <option value="" disabled>
            Select
          </option>
          <option value="working">Working professional</option>
          <option value="higher">Higher Studies</option>
          <option value="other">Other</option>
        </select>
        {errors.currentStatus && (
          <p className="error">{errors.currentStatus}</p>
        )}

        {form.currentStatus === "working" && (
          <div className="grid-2">
            <div>
              <label>Company</label>
              <input
                name="company"
                value={form.company}
                className="input small"
                onChange={handleChange}
              />
              {errors.company && <p className="error">{errors.company}</p>}
            </div>
            <div>
              <label>Job Title</label>
              <input
                name="jobTitle"
                value={form.jobTitle}
                className="input small"
                onChange={handleChange}
              />
              {errors.jobTitle && <p className="error">{errors.jobTitle}</p>}
            </div>
            <div>
              <label>Company Location</label>
              <input
                name="companyLocation"
                value={form.companyLocation}
                className="input small"
                onChange={handleChange}
              />
              {errors.companyLocation && (
                <p className="error">{errors.companyLocation}</p>
              )}
            </div>
          </div>
        )}

        {form.currentStatus === "higher" && (
          <div className="grid-2">
            <div>
              <label>Course / Program</label>
              <input
                name="higherCourse"
                value={form.higherCourse}
                className="input small"
                onChange={handleChange}
              />
              {errors.higherCourse && (
                <p className="error">{errors.higherCourse}</p>
              )}
            </div>
            <div>
              <label>Institution</label>
              <input
                name="higherCollege"
                value={form.higherCollege}
                className="input small"
                onChange={handleChange}
              />
              {errors.higherCollege && (
                <p className="error">{errors.higherCollege}</p>
              )}
            </div>
            <div>
              <label>Location</label>
              <input
                name="higherLocation"
                value={form.higherLocation}
                className="input small"
                onChange={handleChange}
              />
              {errors.higherLocation && (
                <p className="error">{errors.higherLocation}</p>
              )}
            </div>
          </div>
        )}

        <label>Short Bio</label>
        <textarea
          name="bio"
          value={form.bio}
          className="input textarea small"
          placeholder="Tell about yourself..."
          onChange={handleChange}
        />
        {errors.bio && <p className="error">{errors.bio}</p>}

        <button type="submit" className="submit-btn" disabled={isLoading}>
          {isLoading ? "Saving..." : "Save Profile"}
          {!isLoading && <ArrowRight size={18} />}
        </button>
      </form>
    </div>
  );
};

export default AlumniProfilePage;
