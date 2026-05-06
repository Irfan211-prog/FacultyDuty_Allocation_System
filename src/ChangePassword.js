import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { db } from "./firebase";
import { collection, query, where, getDocs, updateDoc, doc } from "firebase/firestore";
import "./ChangePassword.css";

function ChangePassword() {

  const navigate = useNavigate();

  const [facultyDocId, setFacultyDocId] = useState(null);
  const [currentPassword, setCurrentPassword] = useState("");
  const [enteredCurrent, setEnteredCurrent] = useState("");
  const [verified, setVerified] = useState(false);

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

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
        const snap = await getDocs(q);

        if (!snap.empty) {
          const facultyDoc = snap.docs[0];
          setFacultyDocId(facultyDoc.id);
          setCurrentPassword(facultyDoc.data().password);
        }

      } catch (error) {
        console.error(error);
        alert("Error fetching faculty data");
      }
    };

    fetchFaculty();
  }, [navigate]);

  const verifyPassword = () => {

    if (enteredCurrent === currentPassword) {
      setVerified(true);
    } else {
      alert("Incorrect current password");
    }

  };

  const changePassword = async () => {

    if (newPassword !== confirmPassword) {
      alert("Passwords do not match");
      return;
    }

    try {

      await updateDoc(doc(db, "faculty", facultyDocId), {
        password: newPassword
      });

      alert("Password changed successfully");

      navigate("/faculty-home");

    } catch (error) {
      console.error(error);
      alert("Failed to update password");
    }

  };

  return (

    <div className="password-page">

      <h1>Change Password</h1>

      {!verified ? (

        <div className="password-card">

          <label>Enter Current Password</label>

          <input
            type="password"
            value={enteredCurrent}
            onChange={(e) => setEnteredCurrent(e.target.value)}
          />

          <button onClick={verifyPassword}>Verify</button>

        </div>

      ) : (

        <div className="password-card">

          <label>New Password</label>

          <input
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
          />

          <label>Confirm Password</label>

          <input
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />

          <button onClick={changePassword}>Update Password</button>

        </div>

      )}

      <button className="back-btn" onClick={() => navigate(-1)}>
        Back
      </button>

    </div>

  );
}

export default ChangePassword;