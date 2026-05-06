import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { collection, getDocs, query, where } from "firebase/firestore";
import { db } from "./firebase";
import "./FacultyHome.css";
import logo from "./iiitdmk_logo.png";

function FacultyHome() {
  const navigate = useNavigate();
  const [faculty, setFaculty] = useState(null);

  useEffect(() => {
    const checkLogin = async () => {
      const loggedInEmail = localStorage.getItem("facultyLoggedInEmail");
      if (!loggedInEmail) {
        navigate("/faculty-login", { replace: true });
        return;
      }

      try {
        const facultyRef = collection(db, "faculty");
        const q = query(facultyRef, where("email", "==", loggedInEmail));
        const snapshot = await getDocs(q);

        if (!snapshot.empty) {
          const docData = snapshot.docs[0].data();
          setFaculty(docData);
        } else {
          navigate("/faculty-login", { replace: true });
        }
      } catch (error) {
        console.error("Error fetching faculty data:", error);
        navigate("/faculty-login", { replace: true });
      }
    };

    checkLogin();

    // Handle browser back/forward navigation
    const handlePopState = () => {
      const loggedInEmail = localStorage.getItem("facultyLoggedInEmail");
      if (!loggedInEmail) {
        navigate("/faculty-login", { replace: true });
      }
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem("facultyLoggedInEmail");
    localStorage.removeItem("facultyLoggedIn");
    setFaculty(null);
    navigate("/faculty-login", { replace: true }); // replace history to prevent going back
  };

  const handlepassword = () => {
    navigate("/change-pswd");
  }

  if (!faculty) return <div className="loading">Loading...</div>;

  return (
    <div className="faculty-home">
      {/* Navbar */}
      <nav className="faculty-navbar">
        <div className="logo-container">
          <img src={logo} alt="IIITDM Logo" className="logo-img" />
          <span className="logo-text">IIITDM Kurnool</span>
        </div>
        <div className="nav-links">
          <button className="change-pswd" onClick={handlepassword}>
            Change Password
          </button>

          <button className="logout-btn" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </nav>

      {/* Hero / Profile */}
      <section className="hero-section" id="dashboard">
        <h1>Welcome, {faculty.name}!</h1>
        <p>
          Manage your exam duties, update availability, and view assignments all in one secure platform.
        </p>
      </section>

      {/* Features Section */}
      <section className="faculty-features">
        <div className="faculty-feature-card">
          <h2>Details</h2>
          <p>View complete faculty profiles with all necessary details.</p>
          <button className="card-btn" onClick={() => navigate("/faculty-information")}>View All</button>
        </div>

        <div className="faculty-feature-card">
          <h2>Duty Exchange</h2>
          <p>Swap your duties seamlessly with other faculty members.</p>
          <button className="card-btn" onClick={() => navigate("/swap-duty")}>Swap</button>
        </div>

        <div className="faculty-feature-card">
          <h2>View Assigned Duties</h2>
          <p>Check all your allocated exam duties with details like date, time, and venue</p>
          <button className="card-btn" onClick={() => navigate("/view-invigilation")}>View All</button>
        </div>
      </section>

      {/* Footer */}
      <footer className="faculty-footer">
        <p>© 2026 IIITDM Kurnool | Faculty Duty Allocation Portal</p>
      </footer>
    </div>
  );
}

export default FacultyHome;