import React, { useState } from "react";
import "./Auth.css";

// ✅ Use environment variable for backend
const API_BASE = process.env.REACT_APP_BACKEND_URL;

function SignupPage({ setToken }) {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const registerUser = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, email, password })
      });

      const data = await res.json();
      if (res.ok) {
        alert("Signup successful! Please login now.");
      } else {
        alert("Signup failed: " + (data.error || "Unknown error"));
      }
    } catch (err) {
      console.error("Signup error:", err);
      alert("Unable to connect to server. Please try again later.");
    }
  };

  return (
    <div className="auth-form">
      <h2>Signup</h2>
      <input
        type="text"
        placeholder="Username"
        value={username}
        onChange={(e) => setUsername(e.target.value)}
      />
      <input
        type="email"
        placeholder="Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      <input
        type="password"
        placeholder="Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      <button onClick={registerUser}>Signup</button>
    </div>
  );
}

export default SignupPage;
