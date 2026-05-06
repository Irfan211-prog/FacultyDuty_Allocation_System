import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { collection, query, where, getDocs } from "firebase/firestore";
import { db } from "./firebase";
import "./FacultyInformation.css";

function ViewInvigilationDuties() {
  const navigate = useNavigate();
  const [duties, setDuties] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDuties = async () => {
      const email = localStorage.getItem("facultyLoggedInEmail");

      if (!email) {
        navigate("/faculty-login", { replace: true });
        return;
      }

      try {
        const dutiesRef = collection(db, "finalAllocations");

        // Query for logged-in faculty
        const q = query(
          dutiesRef,
          where("faculty", "==", email)
        );

        const snapshot = await getDocs(q);

        const dutyList = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data()
        }));

        setDuties(dutyList);
      } catch (error) {
        console.error("Error fetching duties:", error);
        alert("Error fetching invigilation duties");
      } finally {
        setLoading(false);
      }
    };

    fetchDuties();
  }, [navigate]);

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div className="faculty-page-container">
      {/* HERO SECTION */}
      <div className="faculty-hero">
        <h1>Invigilation Duties</h1>
        <p>Your allocated exam invigilation schedule</p>
      </div>

      {/* CARD */}
      <div className="profile-card">
        <h2 className="profile-title">My Duties</h2>

        <table className="faculty-table">
          <tbody>
            {duties.length === 0 ? (
              <tr>
                <td colSpan="2" style={{ textAlign: "center" }}>
                  No duties allocated
                </td>
              </tr>
            ) : (
              duties.map((duty) => (
                <tr key={duty.id}>
                  <td>
                    <strong>Classroom:</strong> {duty.className} <br />
                    <strong>Day:</strong> {duty.day} <br />
                    <strong>Time:</strong> {duty.examTime} <br />
                    <strong>Duration:</strong> {duty.duration} <br />
                    <strong>Invigilation Hours:</strong> {duty.invigilationHours}
                  </td>
                  <td>
                    <strong>Faculty:</strong> {duty.faculty}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>

        <button className="back-btn" onClick={() => navigate(-1)}>
          Back
        </button>
      </div>
    </div>
  );
}

export default ViewInvigilationDuties;