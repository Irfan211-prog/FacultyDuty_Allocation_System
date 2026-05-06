import React from "react";
import { Link, useNavigate } from "react-router-dom";
import "./App.css";
import logo from "./iiitdmk_logo.png"; // make sure your logo file is in src folder

function Home() {
  const navigate = useNavigate();

  const handleAdminRegistrationClick = () => {
    navigate("/faculty-registration"); // path to FacultyRegistration.js
  };

  const handleFacultyLoginClick = () => {
    navigate("/faculty-login"); // path to FacultyLogin.js
  };

  const handleFacultyAvailabilty =() => {
    navigate("/admin-login-availability");
  }
  
  const handleFacultyLogin =() => {
    navigate("/faculty-login");
  }

  return (
    <div className="app">
      {/* Navbar */}
      <nav className="navbar">
        <div className="logo-container">
          <img src={logo} alt="IIITDM Logo" className="logo-img" />
          <span className="logo-text">IIITDM Kurnool</span>
        </div>
        <div className="nav-links">
          <a href="#home">Home</a>
          <Link to = "/admin-login-availability">Faculty Availability</Link>
          <Link to="/admin-login">Admin Login</Link>
          <button className="login-btn" onClick={handleFacultyLoginClick}>
            Faculty Login
          </button>
        </div>
      </nav>

      {/* Hero */}
      <section className="hero" id="home">
        <h1 className="fade-in">Faculty Duty Management System</h1>
        <p className="slide-up">
          A smart, secure and transparent platform to manage faculty exam duties efficiently.
        </p>
      </section>

      {/* Features */}
      <section className="features">
        <div
          className="feature-card"
          onClick={handleFacultyAvailabilty}
          style={{ cursor: "pointer" }}
        >
          <h2>Faculty Availability</h2>
          <p>Faculty can update and view their duty availability in real-time.</p>
        </div>

        <div
          className="feature-card"
          onClick={handleAdminRegistrationClick}
          style={{ cursor: "pointer" }}
        >
          <h2>Admin Registration</h2>
          <p>Admins can register faculty and manage allocations securely.</p>
        </div>

      <div
          className="feature-card"
          onClick={handleFacultyLogin}
          style={{ cursor: "pointer" }}
        >
          <h2>Faculty Login</h2>
          <p>Faculty can login and see the allocated duties.</p>
        </div>
      </section>

      <footer className="footer">
        <p>© 2026 IIITDM Kurnool | Faculty Duty Allocation Portal</p>
      </footer>
    </div>
  );
}

export default Home;