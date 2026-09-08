import dotenv from "dotenv";
import { GoogleGenerativeAI } from "@google/generative-ai";
dotenv.config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

async function run() {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-3.6-flash" });
    const result = await model.generateContent("Hello Gemini, say hi!");
    console.log(result.response.text());
  } catch (err) {
    console.error("Gemini test failed:", err.message);
  }
}

run();
