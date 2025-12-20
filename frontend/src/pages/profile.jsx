import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import "./Profile.css";

export default function Profile() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const role = state?.userType || "student";

  const [errors, setErrors] = useState({});

  const [form, setForm] = useState({
    fullName: "",
    phone: "",
    collegeName: "",
    collegeLocation: "",
    bio: "",

    // student
    dob: "",
    graduationYear: "",

    // alumni
    completedCourse: "",
    alumniGradYear: "",
    alumniType: "",

    // working
    company: "",
    occupation: "",
    companyLocation: "",

    // higher studies
    higherCollege: "",
    higherCourse: "",
    higherLocation: "",
  });

  /* INPUT FILTERS */
  const lettersOnly = (v) => v.replace(/[^a-zA-Z\s.,]/g, "");
  const yearOnly = (v) => v.replace(/\D/g, "").slice(0, 4);
  const phoneOnly = (v) => v.replace(/\D/g, "").slice(0, 10);

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (
      [
        "fullName",
        "collegeName",
        "collegeLocation",
        "completedCourse",
        "company",
        "occupation",
        "companyLocation",
        "higherCollege",
        "higherCourse",
        "higherLocation",
      ].includes(name)
    ) {
      setForm({ ...form, [name]: lettersOnly(value) });
    } else if (name === "graduationYear" || name === "alumniGradYear") {
      setForm({ ...form, [name]: yearOnly(value) });
    } else if (name === "phone") {
      setForm({ ...form, [name]: phoneOnly(value) });
    } else {
      setForm({ ...form, [name]: value });
    }
  };

  /* VALIDATION */
  const validate = () => {
    const e = {};

    if (!form.fullName) e.fullName = "Required";
    if (form.phone.length !== 10) e.phone = "Enter valid 10-digit number";
    if (!form.collegeName) e.collegeName = "Required";
    if (!form.collegeLocation) e.collegeLocation = "Required";
    if (!form.bio) e.bio = "Required";

    if (role === "student") {
      if (!form.dob) e.dob = "Required";
      if (form.graduationYear.length !== 4)
        e.graduationYear = "Enter 4-digit year";
    }

    if (role === "alumni") {
      if (!form.completedCourse) e.completedCourse = "Required";
      if (form.alumniGradYear.length !== 4)
        e.alumniGradYear = "Enter 4-digit year";
      if (!form.alumniType) e.alumniType = "Select one";

      if (form.alumniType === "working") {
        if (!form.company) e.company = "Required";
        if (!form.occupation) e.occupation = "Required";
        if (!form.companyLocation) e.companyLocation = "Required";
      }

      if (form.alumniType === "higher") {
        if (!form.higherCourse) e.higherCourse = "Required";
        if (!form.higherCollege) e.higherCollege = "Required";
        if (!form.higherLocation) e.higherLocation = "Required";
      }
    }

    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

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
        <h1 className="main-title">
          {role === "student" ? "Student Profile" : "Alumni Profile"}
        </h1>

        {/* BASIC DETAILS */}
        <div className="grid-2">
          <div>
            <label>Full Name</label>
            <input className="input small" name="fullName" onChange={handleChange} />
            {errors.fullName && <p className="error">{errors.fullName}</p>}
          </div>

          <div>
            <label>Phone Number</label>
            <input className="input small" name="phone" onChange={handleChange} />
            {errors.phone && <p className="error">{errors.phone}</p>}
          </div>

          <div>
            <label>College Name</label>
            <input className="input small" name="collegeName" onChange={handleChange} />
            {errors.collegeName && <p className="error">{errors.collegeName}</p>}
          </div>

          <div>
            <label>College Location</label>
            <input className="input small" name="collegeLocation" onChange={handleChange} />
            {errors.collegeLocation && <p className="error">{errors.collegeLocation}</p>}
          </div>
        </div>

        <label>Short Bio</label>
        <textarea className="input textarea small" name="bio" onChange={handleChange} />
        {errors.bio && <p className="error">{errors.bio}</p>}

        {/* STUDENT */}
        {role === "student" && (
          <div className="grid-2">
            <div>
              <label>Date of Birth</label>
              <input type="date" className="input small" name="dob" onChange={handleChange} />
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
        )}

        {/* ALUMNI */}
        {role === "alumni" && (
          <>
            <div className="grid-2">
              <div>
                <label>Completed Course</label>
                <input
                  className="input small"
                  name="completedCourse"
                  onChange={handleChange}
                />
                {errors.completedCourse && (
                  <p className="error">{errors.completedCourse}</p>
                )}
              </div>

              <div>
                <label>Graduation Year</label>
                <input
                  className="input small"
                  name="alumniGradYear"
                  placeholder="YYYY"
                  onChange={handleChange}
                />
                {errors.alumniGradYear && (
                  <p className="error">{errors.alumniGradYear}</p>
                )}
              </div>
            </div>

            <label>Current Status</label>
            <select
              className="input small select-green"
              name="alumniType"
              onChange={handleChange}
            >
              <option value="">Select</option>
              <option value="working">Working</option>
              <option value="higher">Higher Studies</option>
            </select>
            {errors.alumniType && <p className="error">{errors.alumniType}</p>}

            {/* WORKING */}
            {form.alumniType === "working" && (
              <div className="grid-2">
                <div>
                  <label>Company Name</label>
                  <input className="input small" name="company" onChange={handleChange} />
                  {errors.company && <p className="error">{errors.company}</p>}
                </div>

                <div>
                  <label>Occupation</label>
                  <input className="input small" name="occupation" onChange={handleChange} />
                  {errors.occupation && <p className="error">{errors.occupation}</p>}
                </div>

                <div>
                  <label>Company Location</label>
                  <input
                    className="input small"
                    name="companyLocation"
                    onChange={handleChange}
                  />
                  {errors.companyLocation && (
                    <p className="error">{errors.companyLocation}</p>
                  )}
                </div>
              </div>
            )}

            {/* HIGHER STUDIES */}
            {form.alumniType === "higher" && (
              <div className="grid-2">
                <div>
                  <label>Degree / Course</label>
                  <input
                    className="input small"
                    name="higherCourse"
                    onChange={handleChange}
                  />
                  {errors.higherCourse && (
                    <p className="error">{errors.higherCourse}</p>
                  )}
                </div>

                <div>
                  <label>College Name</label>
                  <input
                    className="input small"
                    name="higherCollege"
                    onChange={handleChange}
                  />
                  {errors.higherCollege && (
                    <p className="error">{errors.higherCollege}</p>
                  )}
                </div>

                <div>
                  <label>College Location</label>
                  <input
                    className="input small"
                    name="higherLocation"
                    onChange={handleChange}
                  />
                  {errors.higherLocation && (
                    <p className="error">{errors.higherLocation}</p>
                  )}
                </div>
              </div>
            )}
          </>
        )}

        <button className="submit-btn">
          Save Profile <ArrowRight size={18} />
        </button>
      </form>
    </div>
  );
}
