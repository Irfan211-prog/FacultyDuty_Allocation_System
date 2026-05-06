import React, { useEffect, useState } from "react";
import { db } from "./firebase";
import { collection, getDocs, deleteDoc, doc, updateDoc, query, where } from "firebase/firestore";
import "./viewAllocations.css";

function ViewAllocations() {
  const [allocations, setAllocations] = useState([]);

  // Fetch all allocations
  const fetchAllocations = async () => {
    const snap = await getDocs(collection(db, "finalAllocations"));
    setAllocations(snap.docs.map(d => ({ id: d.id, ...d.data() })));
  };

  useEffect(() => {
    fetchAllocations();
  }, []);

  // Delete allocation without incrementing hours
  const deleteAllocation = async (allocationId) => {
    if (!window.confirm("Are you sure you want to delete this allocation?")) return;

    try {
      await deleteDoc(doc(db, "finalAllocations", allocationId));
      setAllocations(prev => prev.filter(a => a.id !== allocationId)); // remove from UI
    } catch (error) {
      console.error("Error deleting allocation:", error);
      alert("Failed to delete allocation");
    }
  };

  // Mark allocation as done, increment minHours, and remove row
  const markDone = async (allocation) => {
    try {
      const facultyEmail = allocation.faculty;
      const incrementHours = allocation.duration.toLowerCase().includes("mid") ? 2 : 3;

      // Query the faculty document
      const facultyRef = collection(db, "faculty");
      const q = query(facultyRef, where("email", "==", facultyEmail));
      const snap = await getDocs(q);

      if (!snap.empty) {
        const facultyDoc = snap.docs[0];
        // Convert string to number
        const currentMinHours = Number(facultyDoc.data().minHours) || 0;

        // Update minHours instead of invigilationHours
        await updateDoc(doc(db, "faculty", facultyDoc.id), {
          minHours: currentMinHours + incrementHours
        });

        // Remove allocation row from UI
        setAllocations(prev => prev.filter(a => a.id !== allocation.id));

        // Delete allocation from finalAllocations table
        await deleteDoc(doc(db, "finalAllocations", allocation.id));

        alert(`Marked done and updated ${facultyEmail}'s minHours by ${incrementHours}`);
      } else {
        alert("Faculty not found");
      }
    } catch (error) {
      console.error("Error marking done:", error);
      alert("Failed to mark allocation as done");
    }
  };

  return (
    <div className="allocation-page">

      {/* HERO */}
      <div className="allocation-hero">
        <h1>Allocated Faculty Members</h1>
        <p>View and manage all allocated invigilation duties</p>
      </div>

      {/* CARD */}
      <div className="allocation-card">
        {allocations.length === 0 ? (
          <p>No allocations found</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Class</th>
                <th>Faculty</th>
                <th>Day</th>
                <th>Time</th>
                <th>Exam</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {allocations.map((a) => (
                <tr key={a.id}>
                  <td>{a.className}</td>
                  <td>{a.faculty}</td>
                  <td>{a.day}</td>
                  <td>{a.examTime}</td>
                  <td>{a.duration}</td>
                  <td>
                    <button className="done-btn" onClick={() => markDone(a)}>
                      Done
                    </button>
                    <button className="delete-btn" onClick={() => deleteAllocation(a.id)}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

    </div>
  );
}

export default ViewAllocations;