import React, { useState } from "react";
import "./Auth.css";

function SignupPage({ setToken }) {
    const [username, setUsername] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const registerUser = async () => {
        const res = await fetch("http://localhost:5000/api/register", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ username, email, password })
        });

        const data = await res.json();
        if (data.message === "User registered successfully") {
            alert("Signup successful! Now login with your email and password.");
        } else {
            alert("Signup failed: " + (data.error || "Unknown error"));
        }
    };

    return (
        <div className="auth-form">
            <h2>Signup</h2>
            <input type="text" placeholder="Username" onChange={(e) => setUsername(e.target.value)} />
            <input type="email" placeholder="Email" onChange={(e) => setEmail(e.target.value)} />
            <input type="password" placeholder="Password" onChange={(e) => setPassword(e.target.value)} />
            <button onClick={registerUser}>Signup</button>
        </div>
    );
}

export default SignupPage;
