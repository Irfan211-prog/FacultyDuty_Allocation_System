import React, { useEffect, useState } from "react";
import { db } from "./firebase";
import {
  collection,
  getDocs,
  deleteDoc,
  doc
} from "firebase/firestore";
import { useNavigate } from "react-router-dom";
import "./TimeTableView.css";

function ViewFacultySlots() {
  const [slots, setSlots] = useState([]);
  const navigate = useNavigate();

  const fetchSlots = async () => {
    try {
      const snapshot = await getDocs(collection(db, "examSlots"));
      const data = snapshot.docs.map(docItem => ({
        id: docItem.id,
        ...docItem.data()
      }));
      setSlots(data);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    fetchSlots();
  }, []);

  const deleteSlot = async (id) => {
    if (!window.confirm("Delete this faculty slot data?")) return;

    try {
      await deleteDoc(doc(db, "examSlots", id));
      alert("Deleted Successfully");
      fetchSlots();
    } catch (error) {
      console.error(error);
      alert("Error deleting data");
    }
  };

  return (
    <div className="slots-page">
      <h1>Faculty Free Slots</h1>

      <table className="slots-table">
        <thead>
          <tr>
            <th>Faculty Name</th>
            <th>Available Free Slots</th>
            <th>Action</th>
          </tr>
        </thead>

        <tbody>
          {slots.length === 0 ? (
            <tr>
              <td colSpan="3">No Data Found</td>
            </tr>
          ) : (
            slots.map((item) => (
              <tr key={item.id}>
                <td>{item.sirName}</td>
                <td>{item.availableSlots}</td>
                <td>
                  <button
                    className="delete-btn"
                    onClick={() => deleteSlot(item.id)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>

      {/* Small back button at the bottom */}
      <button
        className="small-back-btn"
        onClick={() => navigate(-1)}
        style={{
            marginTop: "10px",
            padding: "15px 20px",
            fontSize: "20px",
            borderRadius: "5px",
            width: "auto" // prevents stretching
        }}
        >
        Back
        </button>
    </div>
  );
}

export default ViewFacultySlots;