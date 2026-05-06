import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { collection, query, where, getDocs } from "firebase/firestore";
import { db } from "./firebase";
import "./FacultyInformation.css";

function FacultyInformation() {
  const navigate = useNavigate();
  const [faculty, setFaculty] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFaculty = async () => {
      const email = localStorage.getItem("facultyLoggedInEmail");
      if (!email) {
        navigate("/faculty-login", { replace: true });
        return;
      }

      try {
        const facultyRef = collection(db, "faculty");
        const q = query(facultyRef, where("email", "==", email));
        const snapshot = await getDocs(q);

        if (!snapshot.empty) {
          const docData = snapshot.docs[0].data();
          setFaculty(docData);
        } else {
          alert("No faculty data found for your email");
          navigate("/faculty-home", { replace: true });
        }
      } catch (error) {
        console.error("Error fetching faculty data:", error);
        alert("Error fetching data. Try again later.");
      } finally {
        setLoading(false);
      }
    };

    fetchFaculty();
  }, [navigate]);

  if (loading) return <div className="loading">Loading...</div>;
  if (!faculty) return null;

  return (
    <div className="faculty-page-container">

      {/* HERO SECTION */}
      <div className="faculty-hero">
        <h1>Faculty Profile</h1>
        <p>View your personal and workload details</p>
      </div>

      {/* PROFILE CARD */}
      <div className="profile-card">
        <h2 className="profile-title">Profile Details</h2>

        <table className="faculty-table">
          <tbody>
            <tr>
              <td>Name</td>
              <td>{faculty.name}</td>
            </tr>
            <tr>
              <td>Email</td>
              <td>{faculty.email}</td>
            </tr>
            <tr>
              <td>Department</td>
              <td>{faculty.department}</td>
            </tr>
            <tr>
              <td>Designation</td>
              <td>{faculty.designation}</td>
            </tr>
            <tr>
              <td>Min Hours</td>
              <td>{faculty.minHours || 0}</td>
            </tr>
            <tr>
              <td>Max Hours</td>
              <td>{faculty.maxHours || 0}</td>
            </tr>
          </tbody>
        </table>

        <button className="back-btn" onClick={() => navigate(-1)}>
          Back
        </button>
      </div>
    </div>
  );
}

export default FacultyInformation;