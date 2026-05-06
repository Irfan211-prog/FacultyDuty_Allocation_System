import React, { useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "./firebase";
import { useNavigate } from "react-router-dom";
import "./AdminLogin1.css";

function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();

    const adminRef = collection(db, "admins");
    const snapshot = await getDocs(adminRef);

    let validAdmin = false;

    snapshot.forEach((doc) => {
      const data = doc.data();
      if (data.email === email && data.password === password) {
        validAdmin = true;
        localStorage.setItem("adminLoggedIn", "true");
      }
    });

    if (validAdmin) {
      navigate("/admin-home");
    } else {
      alert("Invalid Email or Password");
    }
  };

  return (
    <div className="admin-login-container">
      <div className="admin-login-card">
        <h2>Admin Login</h2>

        <form onSubmit={handleLogin}>
          <input
            type="email"
            placeholder="Admin Email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <input
            type="password"
            placeholder="Password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <button type="submit">Login</button>
        </form>
      </div>
    </div>
  );
}

export default AdminLogin;