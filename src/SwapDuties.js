import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { db } from "./firebase";
import {
  collection,
  getDocs,
  updateDoc,
  doc
} from "firebase/firestore";
import "./SwapDuties.css";

function SwapDuties() {
  const navigate = useNavigate();
  const [facultyList, setFacultyList] = useState([]);
  const [myDuties, setMyDuties] = useState([]);
  const [selectedFaculty, setSelectedFaculty] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      const email = localStorage.getItem("facultyLoggedInEmail");
      if (!email) {
        navigate("/faculty-login", { replace: true });
        return;
      }

      try {
        // Fetch all faculties
        const facultySnap = await getDocs(collection(db, "faculty"));
        const faculties = facultySnap.docs.map(doc => doc.data());
        setFacultyList(faculties.filter(f => f.email !== email)); // exclude logged-in faculty

        // Fetch duties for logged-in faculty
        const dutySnap = await getDocs(collection(db, "finalAllocations"));
        const duties = dutySnap.docs
          .map(doc => ({ id: doc.id, ...doc.data() }))
          .filter(d => d.faculty === email);
        setMyDuties(duties);
      } catch (err) {
        console.error(err);
        alert("Error fetching data");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [navigate]);

  const handleFacultyChange = (dutyId, newFacultyEmail) => {
    setSelectedFaculty(prev => ({ ...prev, [dutyId]: newFacultyEmail }));
  };

  const swapDuty = async (duty) => {
    const newEmail = selectedFaculty[duty.id];
    if (!newEmail) {
      alert("Select a faculty to swap with");
      return;
    }

    try {
      await updateDoc(doc(db, "finalAllocations", duty.id), {
        faculty: newEmail
      });

      alert(`Duty swapped with ${newEmail}`);

      // Update local state
      setMyDuties(prev => prev.filter(d => d.id !== duty.id));
      setSelectedFaculty(prev => {
        const updated = { ...prev };
        delete updated[duty.id];
        return updated;
      });
    } catch (err) {
      console.error(err);
      alert("Failed to swap duty");
    }
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div className="swap-page">
      <h1>Swap Your Invigilation Duties</h1>

      {myDuties.length === 0 ? (
        <p>No duties assigned to you</p>
      ) : (
        <table className="swap-table">
          <thead>
            <tr>
              <th>Class</th>
              <th>Day</th>
              <th>Time</th>
              <th>Exam</th>
              <th>Swap With</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {myDuties.map(duty => (
              <tr key={duty.id}>
                <td>{duty.className}</td>
                <td>{duty.day}</td>
                <td>{duty.examTime}</td>
                <td>{duty.duration}</td>
                <td>
                  <select
                    value={selectedFaculty[duty.id] || ""}
                    onChange={(e) => handleFacultyChange(duty.id, e.target.value)}
                  >
                    <option value="">--Select Faculty--</option>
                    {facultyList.map(f => (
                      <option key={f.email} value={f.email}>
                        {f.email}
                      </option>
                    ))}
                  </select>
                </td>
                <td>
                  <button onClick={() => swapDuty(duty)}>Swap</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {/* BACK BUTTON */}
      <button className="back-btn" onClick={() => navigate(-1)}>
        Back
      </button>
    </div>
  );
}

export default SwapDuties;