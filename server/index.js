import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "./models/User.js";
import dotenv from "dotenv";
dotenv.config();

import mongoose from "mongoose";
import express from "express";
import cors from "cors";
import OpenAI from "openai";
import postRoutes from "./post.js";

const LM_STUDIO_URLS = [
  process.env.LM_STUDIO_URL,
  "http://127.0.0.1:1234/v1/chat/completions",
  "http://localhost:1234/v1/chat/completions",
].filter(Boolean);

const LM_STUDIO_MODEL = process.env.LM_STUDIO_MODEL || "local-model";
const openaiApiKey = process.env.OPENAI_API_KEY;
const openai = openaiApiKey ? new OpenAI({ apiKey: openaiApiKey }) : null;

console.log("AI provider priority: LM Studio first, OpenAI optional");
console.log("LM Studio endpoints:", LM_STUDIO_URLS.length ? LM_STUDIO_URLS.join(", ") : "<not configured>");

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
app.use(cors());
app.use(express.json());

app.use("/api/posts", postRoutes);

// ✅ Ask route
app.post("/api/ask", async (req, res) => {
  try {
    const { question } = req.body;
    if (!question || !question.trim()) {
      return res.status(400).json({ error: "Question is required." });
    }

    let answer = "";
    let lastError = "LM Studio is not reachable. Start LM Studio server.";

    // Try LM Studio first
    for (const endpoint of LM_STUDIO_URLS) {
      try {
        const response = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            model: LM_STUDIO_MODEL,
            messages: [{ role: "user", content: question }],
          }),
        });

        const data = await response.json();

        if (response.ok && data.choices && data.choices.length > 0) {
          const choice = data.choices[0];
          answer = choice?.message?.content || choice?.text || "No answer received from LM Studio.";
          break;
        }

        lastError = data.error || `LM Studio returned ${response.status}`;
        console.error("LM Studio request failed", endpoint, response.status, response.statusText, data);
      } catch (err) {
        lastError = err.message || "LM Studio is not reachable.";
        console.error("LM Studio fetch failed for", endpoint, err);
      }
    }

    // If LM Studio fails, try OpenAI (optional)
    if (!answer && openai) {
      try {
        const aiResponse = await openai.chat.completions.create({
          model: "gpt-4o-mini",
          messages: [{ role: "user", content: question }],
        });
        const choice = aiResponse.choices?.[0];
        answer = choice?.message?.content || choice?.text || "No answer returned from OpenAI.";
      } catch (openaiErr) {
        console.error("OpenAI error:", openaiErr);
        answer = "AI service unavailable.";
      }
    }

    if (!answer) {
      answer = lastError;
    }

    try {
      await Chat.create({ question, answer });
    } catch (dbErr) {
      console.warn("History save skipped:", dbErr.message);
    }

    res.json({ answer });
  } catch (err) {
    console.error("AI request failed:", err);
    res.status(500).json({ error: err.message || "AI request failed." });
  }
});

// Chat history routes
app.get("/api/history", async (req, res) => {
  try {
    const history = await Chat.find().sort({ timestamp: -1 });
    res.json(history);
  } catch (err) {
    console.error("History error:", err);
    res.status(500).json({ error: "Unable to load chat history" });
  }
});

app.delete("/api/history", async (req, res) => {
  try {
    await Chat.deleteMany({});
    res.json({ message: "Chat history cleared" });
  } catch (err) {
    console.error("Error clearing history:", err);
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

app.listen(5000, () => console.log("🚀 Server running on port 5000"));
