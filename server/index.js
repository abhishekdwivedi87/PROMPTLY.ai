import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "./models/User.js";
import dotenv from "dotenv";
dotenv.config();

import mongoose from "mongoose";
import express from "express";
import cors from "cors";
import { GoogleGenerativeAI } from "@google/generative-ai";

if (!globalThis.fetch) {
  const fetchModule = await import("node-fetch");
  globalThis.fetch = fetchModule.default;
}

// Chat Schema
const chatSchema = new mongoose.Schema({
  question: String,
  answer: String,
  timestamp: { type: Date, default: Date.now }
});
const Chat = mongoose.model("Chat", chatSchema);

// Connect to MongoDB Atlas
mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log("✅ MongoDB connected"))
.catch(err => console.error("❌ MongoDB connection error:", err));

const app = express();

// ✅ Allow your Vercel frontend domain
app.use(cors({
  origin: "https://promptly-ai-kappa.vercel.app/", // replace with your actual Vercel URL
  credentials: true
}));

app.use(express.json());

// ✅ Initialize Gemini
const genAI = process.env.GEMINI_API_KEY ? new GoogleGenerativeAI(process.env.GEMINI_API_KEY) : null;

// ✅ Ask route (Gemini API)
app.post("/api/ask", async (req, res) => {
  try {
    const { question } = req.body;
    if (!question || !question.trim()) {
      return res.status(400).json({ error: "Question is required." });
    }

    let answer = "";

    if (genAI) {
      try {
        // 🔹 Use a supported model
        const model = genAI.getGenerativeModel({ model: "gemini-3.6-flash" });
        
        const result = await model.generateContent(question);
        answer = result.response.text();
      } catch (err) {
        console.error("Gemini error:", err.message);
        answer = "⚠️ Gemini API request failed.";
      }
    } else {
      answer = "⚠️ Gemini API key not configured.";
    }

    // Save to history
    try {
      await Chat.create({ question, answer });
    } catch (dbErr) {
      console.warn("History save skipped:", dbErr.message);
    }

    res.json({ answer });
  } catch (err) {
    res.status(500).json({ error: err.message || "AI request failed." });
  }
});

// Chat history routes
app.get("/api/history", async (req, res) => {
  try {
    const history = await Chat.find().sort({ timestamp: -1 });
    res.json(history);
  } catch (err) {
    res.status(500).json({ error: "Unable to load chat history" });
  }
});

app.delete("/api/history", async (req, res) => {
  try {
    await Chat.deleteMany({});
    res.json({ message: "Chat history cleared" });
  } catch (err) {
    res.status(500).json({ error: "Could not clear history" });
  }
});

// Register new user
app.post("/api/register", async (req, res) => {
  try {
    const { username, email, password } = req.body;
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = new User({ username, email, password: hashedPassword });
    await user.save();
    res.json({ message: "User registered successfully" });
  } catch (err) {
    res.status(400).json({ error: "Registration failed", details: err });
  }
});

// Login existing user
app.post("/api/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ error: "User not found" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ error: "Invalid credentials" });

    const token = jwt.sign({ id: user._id }, "secretkey", { expiresIn: "1h" });
    res.json({ token });
  } catch (err) {
    res.status(400).json({ error: "Login failed", details: err });
  }
});

// ✅ Root route for browser check
app.get("/", (req, res) => {
  res.send("🚀 Backend is running successfully!");
});

// ✅ Use dynamic port for local/Render
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
