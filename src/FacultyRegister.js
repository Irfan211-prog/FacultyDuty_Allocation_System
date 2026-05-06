import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { collection, addDoc } from "firebase/firestore";
import { db } from "./firebase";
import "./FacultyRegistercss.css";

function FacultyRegister() {

  const navigate = useNavigate();

  const [faculty, setFaculty] = useState({
    name: "",
    email: "",
    designation: "",
    department: "",
    minHours: "",
    maxHours: "",
    password: "",
    confirmPassword: ""
  });

  const [message, setMessage] = useState("");

  // Handle input change
  const handleChange = (e) => {

    const { name, value } = e.target;

    setFaculty({
      ...faculty,
      [name]: value
    });

  };

  // Logout function
  const handleLogout = () => {
    navigate("/");
  };

  // Submit form
  const handleSubmit = async (e) => {

    e.preventDefault();

    const emailPattern = /^[a-zA-Z0-9._%+-]+@iiitk\.ac\.in$/;

    // Check email domain
    if (!emailPattern.test(faculty.email)) {
      setMessage("Only IIITK email addresses (@iiitk.ac.in) are allowed");
      return;
    }

    // Check password length
    if (faculty.password.length < 6) {
      setMessage("Password must be at least 6 characters long");
      return;
    }

    // Check password match
    if (faculty.password !== faculty.confirmPassword) {
      setMessage("Passwords do not match");
      return;
    }

    // Check min and max hours
    if (Number(faculty.minHours) > Number(faculty.maxHours)) {
      setMessage("Minimum hours cannot be greater than maximum hours");
      return;
    }

    try {

      await addDoc(collection(db, "faculty"), {
        name: faculty.name,
        email: faculty.email,
        designation: faculty.designation,
        department: faculty.department,
        minHours: Number(faculty.minHours),
        maxHours: Number(faculty.maxHours),
        password: faculty.password
      });

      alert("Faculty added successfully");

      // Refresh page
      window.location.reload();

    } catch (error) {

      console.error("Error adding faculty:", error);
      setMessage("Error saving faculty data");

    }

  };

  return (

    <div className="add-faculty-container">

      {/* Header */}
      <div className="add-faculty-header">
        <h2>Add Faculty</h2>
        <p>Enter faculty details for invigilation allocation</p>
      </div>

      {/* Card */}
      <div className="add-faculty-card">

        <form className="add-faculty-form" onSubmit={handleSubmit}>

          {/* Name */}
          <div className="add-faculty-field">
            <label>Faculty Name</label>
            <input
              type="text"
              name="name"
              value={faculty.name}
              onChange={handleChange}
              placeholder="Enter faculty name"
              required
            />
          </div>

          {/* Email */}
          <div className="add-faculty-field">
            <label>Email</label>
            <input
              type="email"
              name="email"
              value={faculty.email}
              onChange={handleChange}
              placeholder="Enter IIITK email"
              required
            />
          </div>

          {/* Designation */}
          <div className="add-faculty-field">
            <label>Designation</label>
            <select
              name="designation"
              value={faculty.designation}
              onChange={handleChange}
              required
            >
              <option value="">Select Designation</option>
              <option>Assistant Professor</option>
              <option>Associate Professor</option>
              <option>Professor</option>
            </select>
          </div>

          {/* Department */}
          <div className="add-faculty-field">
            <label>Department</label>
            <select
              name="department"
              value={faculty.department}
              onChange={handleChange}
              required
            >
              <option value="">Select Department</option>
              <option>CSE</option>
              <option>ECE</option>
              <option>MECH</option>
            </select>
          </div>

          {/* Minimum Hours */}
          <div className="add-faculty-field">
            <label>Minimum Invigilation Hours</label>
            <input
              type="number"
              name="minHours"
              value={faculty.minHours}
              onChange={handleChange}
              placeholder="Enter minimum hours"
              required
            />
          </div>

          {/* Maximum Hours */}
          <div className="add-faculty-field">
            <label>Maximum Invigilation Hours</label>
            <input
              type="number"
              name="maxHours"
              value={faculty.maxHours}
              onChange={handleChange}
              placeholder="Enter maximum hours"
              required
            />
          </div>

          {/* Password */}
          <div className="add-faculty-field">
            <label>Password</label>
            <input
              type="password"
              name="password"
              value={faculty.password}
              onChange={handleChange}
              placeholder="Enter password (min 6 characters)"
              required
            />
          </div>

          {/* Confirm Password */}
          <div className="add-faculty-field">
            <label>Confirm Password</label>
            <input
              type="password"
              name="confirmPassword"
              value={faculty.confirmPassword}
              onChange={handleChange}
              placeholder="Confirm password"
              required
            />
          </div>

          {/* Save Button */}
          <button className="add-faculty-btn" type="submit">
            Save Faculty
          </button>

          {/* Logout Button */}
          <button
            className="add-faculty-btn logout-btn"
            type="button"
            onClick={handleLogout}
          >
            Logout
          </button>

        </form>

        {message && <p className="message">{message}</p>}

      </div>

    </div>

  );
}

export default FacultyRegister;