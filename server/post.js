import dotenv from "dotenv";
dotenv.config();

import mongoose from "mongoose";
import express from "express";
import OpenAI from "openai";

const openaiApiKey = process.env.OPENAI_API_KEY;
const openai = openaiApiKey ? new OpenAI({ apiKey: openaiApiKey }) : null;

const router = express.Router();

// Schema
const postSchema = new mongoose.Schema({
  prompt: { type: String, required: true },
  image: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});
const Post = mongoose.model("Post", postSchema);

// Routes
router.post("/generate", async (req, res) => {
  if (!openai) {
    return res.status(500).json({ error: "Server misconfiguration: OPENAI_API_KEY is missing." });
  }

  try {
    const { prompt } = req.body;
    const aiResponse = await openai.images.generate({
      model: "gpt-image-1",
      prompt,
      size: "512x512"
    });

    const imageUrl = aiResponse.data[0].url;
    const newPost = await Post.create({ prompt, image: imageUrl });
    res.status(201).json(newPost);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get("/", async (req, res) => {
  try {
    const posts = await Post.find();
    res.json(posts);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
