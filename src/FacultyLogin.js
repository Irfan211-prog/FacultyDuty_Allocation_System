import React, { useState } from "react";
import { collection, getDocs, query, where } from "firebase/firestore";
import { db } from "./firebase";
import { useNavigate } from "react-router-dom";
import "./FacultyLogin.css";

function FacultyLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      // Reference to faculty collection
      const facultyRef = collection(db, "faculty");
      // Query for matching email and password
      const q = query(facultyRef, where("email", "==", email), where("password", "==", password));
      const snapshot = await getDocs(q);

      if (!snapshot.empty) {
        const docData = snapshot.docs[0].data();

        // Store login info in localStorage
        localStorage.setItem("facultyLoggedIn", "true");
        localStorage.setItem("facultyLoggedInEmail", docData.email);

        // Redirect to FacultyHome
        navigate("/faculty-home");
      } else {
        alert("Invalid Email or Password");
      }
    } catch (error) {
      console.error("Error logging in:", error);
      alert("Something went wrong. Please try again.");
    }
  };

  return (
    <div className="faculty-login-container">
      <div className="login-card">
        <h2>Faculty Login</h2>
        <form onSubmit={handleLogin}>
          <input
            type="email"
            placeholder="Faculty Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <button type="submit">Login</button>
        </form>
      </div>
    </div>
  );
}

export default FacultyLogin;