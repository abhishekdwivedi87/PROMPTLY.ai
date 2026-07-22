import React, { useState, useEffect } from "react";
import "./App.css";
import logo from "./logo.svg";
import { FaHistory, FaCommentDots, FaTrash, FaDownload, FaPalette } from "react-icons/fa";
import AuthPage from "./AuthPage";     // ✅ Login form
import SignupPage from "./SignupPage"; // ✅ Signup form

// ✅ Use environment variable for backend
const API_BASE = process.env.REACT_APP_BACKEND_URL;

function App() {
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [showSignup, setShowSignup] = useState(false);

  if (!token) {
    return (
      <div>
        {showSignup ? (
          <SignupPage setToken={setToken} />
        ) : (
          <AuthPage setToken={setToken} />
        )}
        <button onClick={() => setShowSignup(!showSignup)}>
          {showSignup ? "Already have an account? Login" : "New user? Signup"}
        </button>
      </div>
    );
  }

  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [history, setHistory] = useState([]);
  const [darkMode, setDarkMode] = useState(false);
  const [theme, setTheme] = useState("default");
  const [loading, setLoading] = useState(false);

  const askAI = async () => {
    try {
      setLoading(true);
      setAnswer("");

      if (!question.trim()) {
        setAnswer("Please type a question first.");
        setLoading(false);
        return;
      }

      const response = await fetch(`${API_BASE}/api/ask`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ question }),
      });

      const data = await response.json();
      if (!response.ok) {
        setAnswer(data.error || "Sorry, I couldn't get an answer right now.");
      } else {
        setAnswer(typeof data.answer === "object" ? JSON.stringify(data.answer) : String(data.answer));
      }
      fetchHistory();
    } catch (err) {
      console.error("Client error:", err);
      setAnswer("Sorry, I couldn't get an answer right now.");
    } finally {
      setLoading(false);
    }
  };

  const fetchHistory = async () => {
    try {
      const response = await fetch(`${API_BASE}/api/history`, {
        method: "GET",
        headers: { "Authorization": `Bearer ${token}` }
      });
      const data = await response.json();
      const normalizedHistory = Array.isArray(data)
        ? data
        : Array.isArray(data?.history)
          ? data.history
          : [];
      setHistory(normalizedHistory);
    } catch (err) {
      console.error("Error fetching history:", err);
      setHistory([]);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const exportHistory = () => {
    if (!history || history.length === 0) {
      alert("No history to export!");
      return;
    }
    const rows = history.map(chat => `${chat.question},${typeof chat.answer === "object" ? JSON.stringify(chat.answer) : String(chat.answer)}`);
    const csvContent = "data:text/csv;charset=utf-8," + rows.join("\n");
    const link = document.createElement("a");
    link.setAttribute("href", encodeURI(csvContent));
    link.setAttribute("download", "chat_history.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const startVoiceInput = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Voice input not supported in this browser.");
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.start();
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setQuestion(transcript);
    };
    recognition.onerror = (err) => {
      console.error("Voice input error:", err);
    };
  };

  return (
    <div className="app-container">
      {/* Sidebar */}
      <div className="sidebar">
        <h2><FaHistory style={{ marginRight: "8px" }} /> Chat History</h2>
        <ul>
          {history.map((chat, index) => (
            <li key={index} onClick={() => setAnswer(typeof chat.answer === "object" ? JSON.stringify(chat.answer) : String(chat.answer))}>
              <FaCommentDots style={{ marginRight: "8px" }} /> {chat.question}
            </li>
          ))}
        </ul>

        <button 
          onClick={async () => {
            await fetch(`${API_BASE}/api/history`, {
              method: "DELETE",
              headers: { "Authorization": `Bearer ${token}` }
            });
            setHistory([]);
            setAnswer("");
          }} 
          className="clear-btn"
        >
          <FaTrash style={{ marginRight: "6px" }} /> Clear History
        </button>

        <button onClick={exportHistory} className="export-btn">
          <FaDownload style={{ marginRight: "6px" }} /> Export History
        </button>

        <div style={{ marginTop: "15px" }}>
          <FaPalette style={{ marginRight: "6px" }} /> 
          <select value={theme} onChange={(e) => setTheme(e.target.value)} className="theme-selector">
            <option value="default">Default</option>
            <option value="dark">Dark</option>
            <option value="green">Green</option>
          </select>
        </div>
      </div>

      {/* Main Panel */}
      <div className={`main-panel ${darkMode ? "dark" : ""}`}>
        <div className="app-header">
          <img src={logo} alt="promptly.ai logo" className="app-logo" />
          <div className="app-header-copy">
            <h1 className="app-title">Promptly.ai</h1>
            <p className="app-tagline">AI answers delivered fast, clearly, and on demand.</p>
          </div>
        </div>

        <div className="input-section">
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Type your question and tap Ask"
          />
          <button onClick={askAI}>Ask</button>
        </div>

        <div className="answer-box">
          <h2>Answer</h2>
          {loading ? (
            <div className="spinner"></div>
          ) : (
            <p>{typeof answer === "object" ? JSON.stringify(answer) : String(answer)}</p>
          )}
        </div>

        <button onClick={startVoiceInput} className="mic-btn">🎤</button>
        <button className="toggle-btn" onClick={() => setDarkMode(!darkMode)}>
          {darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
        </button>
      </div>
    </div>
  );
}

export default App;
