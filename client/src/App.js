import React, { useState, useEffect, useRef } from "react";
import "./App.css";
import logo from "./logo.svg";
import {
  FaHistory,
  FaCommentDots,
  FaTrash,
  FaDownload,
  FaPalette,
  FaGithub,
  FaLinkedin,
  FaInstagram,
  FaEnvelope,
} from "react-icons/fa";
import AuthPage from "./AuthPage";
import SignupPage from "./SignupPage";

function App() {
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [showSignup, setShowSignup] = useState(false);
  const [chatSession, setChatSession] = useState([]);
  const [question, setQuestion] = useState("");
  const [history, setHistory] = useState([]);
  const [darkMode, setDarkMode] = useState(false);
  const [theme, setTheme] = useState("default");
  const [loading, setLoading] = useState(false);
  const [inputAtTop, setInputAtTop] = useState(true);

  const messagesRef = useRef(null);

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

  const askAI = async () => {
    if (!question.trim()) return;
    setLoading(true);

    try {
      const response = await fetch("/api/ask", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
        body: JSON.stringify({ question }),
      });

      const data = await response.json();
      const newEntry = { question, answer: data.answer || "No answer" };
      setChatSession((prev) => [...prev, newEntry]);
      setQuestion("");
      setInputAtTop(false);
      fetchHistory();
    } catch (err) {
      console.error("Client error:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchHistory = async () => {
    try {
      const response = await fetch("/api/history", {
        method: "GET",
        headers: { "Authorization": `Bearer ${token}` },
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

  useEffect(() => {
    if (messagesRef.current) {
      messagesRef.current.scrollTop = messagesRef.current.scrollHeight;
    }
  }, [chatSession]);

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
        <h2>
          <FaHistory style={{ marginRight: "8px" }} /> Chat History
        </h2>
        <div className="history-scroll">
          <ul>
            {history.map((chat, index) => (
              <li
                key={index}
                onClick={() =>
                  setChatSession([{ question: chat.question, answer: chat.answer }])
                }
              >
                <FaCommentDots style={{ marginRight: "8px" }} /> {chat.question}
              </li>
            ))}
          </ul>
        </div>

        <button
          onClick={async () => {
            await fetch("/api/history", {
              method: "DELETE",
              headers: { "Authorization": `Bearer ${token}` },
            });
            setHistory([]);
            setChatSession([]);
          }}
          className="clear-btn"
        >
          <FaTrash style={{ marginRight: "6px" }} /> Clear History
        </button>

        <button onClick={() => {
          if (!history || history.length === 0) {
            alert("No history to export!");
            return;
          }
          const rows = history.map(chat => `${chat.question},${chat.answer}`);
          const csvContent = "data:text/csv;charset=utf-8," + rows.join("\n");
          const link = document.createElement("a");
          link.setAttribute("href", encodeURI(csvContent));
          link.setAttribute("download", "chat_history.csv");
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
        }} className="export-btn">
          <FaDownload style={{ marginRight: "6px" }} /> Export History
        </button>

        <div style={{ marginTop: "15px" }}>
          <FaPalette style={{ marginRight: "6px" }} />
          <select
            value={theme}
            onChange={(e) => setTheme(e.target.value)}
            className="theme-selector"
          >
            <option value="default">Default</option>
            <option value="dark">Dark</option>
            <option value="green">Green</option>
          </select>
        </div>

        {/* Connect with me pinned at bottom */}
        <div className="connect-box">
          <p>© 2026 Abhishek Dwivedi | Connect with me:</p>
          <div className="social-icons">
            <a href="mailto:abhishekdwivediofficial65@gmail.com"><FaEnvelope /></a>
            <a href="https://github.com/abhishek-dwivedi87" target="_blank" rel="noreferrer"><FaGithub /></a>
            <a href="https://www.linkedin.com/in/abhishek-dwivedi-6156312b9" target="_blank" rel="noreferrer"><FaLinkedin /></a>
            <a href="https://instagram.com/abhishek_.dwivedi_" target="_blank" rel="noreferrer"><FaInstagram /></a>
          </div>
        </div>
      </div>

      {/* Main Panel */}
      <div className={`main-panel ${darkMode ? "dark" : ""}`}>
        <div className="center-header">
          <img src={logo} alt="Promptly.ai logo" className="center-logo" />
          <h1 className="app-title">Promptly.ai</h1>
          <p className="app-tagline">
            AI answers delivered fast, clearly, and on demand.
          </p>
        </div>

        {inputAtTop && (
          <div className="composer top">
            <div className="composer-inner">
              <button onClick={startVoiceInput} className="mic-btn">🎤</button>
              <input
                type="text"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="Type your question..."
                onKeyDown={(e) => e.key === "Enter" && askAI()}
              />
              <button className="ask-btn" onClick={askAI} disabled={loading}>
                {loading ? "Thinking..." : "Ask"}
              </button>
            </div>
          </div>
        )}

        <div className="messages-area" ref={messagesRef}>
          {chatSession.map((entry, idx) => (
            <div key={idx} className="chat-entry">
              <p className="question">You: {entry.question}</p>
              <p className="answer">AI: {entry.answer}</p>
            </div>
          ))}
          {loading && <div className="spinner"></div>}
        </div>

        {!inputAtTop && (
          <div className="composer bottom">
            <div className="composer-inner">
              <button onClick={startVoiceInput} className="mic-btn">🎤</button>
              <input
                type="text"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="Type your question..."
                onKeyDown={(e) => e.key === "Enter" && askAI()}
              />
              <button className="ask-btn" onClick={askAI} disabled={loading}>
                {loading ? "Thinking..." : "Ask"}
              </button>
              <button
                className="toggle-btn"
                onClick={() => setDarkMode(!darkMode)}
              >
                {darkMode ? "Light Mode" : "Dark Mode"}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;