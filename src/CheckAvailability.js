// CheckAvailability.js
import React, { useEffect, useState } from "react";
import { db } from "./firebase";
import { collection, getDocs, deleteDoc, doc } from "firebase/firestore";
import "./CheckAvailability.css";

function CheckAvailability() {
  const [facultyData, setFacultyData] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchFacultyData = async () => {
    setLoading(true);
    try {
      const snapshot = await getDocs(collection(db, "examSlots"));
      const data = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data()
      }));
      setFacultyData(data);
    } catch (err) {
      console.error("Error fetching faculty data:", err);
      alert("Error fetching data from Firebase");
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchFacultyData();
  }, []);

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this record?")) {
      try {
        await deleteDoc(doc(db, "examSlots", id));
        setFacultyData((prev) => prev.filter((faculty) => faculty.id !== id));
        alert("Deleted successfully");
      } catch (err) {
        console.error("Error deleting record:", err);
        alert("Failed to delete");
      }
    }
  };

  return (
    <div className="availability-container">
      <header className="availability-hero">
        <h1>Faculty Availability</h1>
        <p>Check free periods of all faculty at a glance</p>
      </header>

      {loading ? (
        <p className="loading-text">Loading data...</p>
      ) : (
        <div className="availability-table-card">
          <table className="availability-table">
            <thead>
              <tr>
                <th>Faculty Name</th>
                <th>Exam Type</th>
                <th>Free Periods</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {facultyData.length === 0 ? (
                <tr>
                  <td colSpan="4">No data found</td>
                </tr>
              ) : (
                facultyData.map((faculty) => (
                  <tr key={faculty.id}>
                    <td>{faculty.sirName}</td>
                    <td>{faculty.examType}</td>
                    <td>
                      {faculty.availableSlots.length === 0
                        ? "No free periods"
                        : faculty.availableSlots.join(", ")}
                    </td>
                    <td>
                      <button
                        className="delete-btn"
                        onClick={() => handleDelete(faculty.id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default CheckAvailability;