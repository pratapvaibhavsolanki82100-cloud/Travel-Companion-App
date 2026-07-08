require("dotenv").config();

const express = require("express");
const cors = require("cors");
const axios = require("axios");
const { getAIResponse } = require("./services/ai");
const { getWeather } = require("./services/weather");

const app = express();

app.use(cors());
app.use(express.json());

// Home Route
app.get("/", (req, res) => {
  res.send(`
    <h1>🚀 Travel Companion AI Backend</h1>
    <p>Backend is running successfully.</p>
    <p>Health Check: <a href="/api/health">/api/health</a></p>
  `);
});

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", message: "Travel Companion AI is running!" });
});

app.post("/api/chat", async (req, res) => {
  try {
    const { message, userProfile, conversationHistory = [] } = req.body;

    if (!message || message.trim() === "") {
      return res.status(400).json({ error: "Message cannot be empty" });
    }

    const locationForWeather =
      userProfile?.destination || userProfile?.currentLocation;

    let weatherInfo = "Check locally";

    if (locationForWeather) {
      weatherInfo = await getWeather(locationForWeather);
    }

    const reply = await getAIResponse(
      message,
      userProfile || {},
      conversationHistory,
      weatherInfo
    );

    res.json({
      reply,
      weather: weatherInfo,
    });
  } catch (error) {
    console.error("Chat error:", error.response?.data || error.message);

    const status = error.response?.status;

    if (status === 401) {
      const usingOpenAI =
        !!process.env.OPENAI_API_KEY &&
        process.env.OPENAI_API_KEY !== "your_openai_api_key_here";

      const usingGroq =
        !!process.env.GROQ_API_KEY &&
        process.env.GROQ_API_KEY !== "your_groq_api_key_here";

      const usingGemini =
        !!process.env.GEMINI_API_KEY &&
        process.env.GEMINI_API_KEY !== "your_gemini_api_key_here";

      if (usingOpenAI) {
        return res.status(401).json({
          error: "Invalid OpenAI API key. Check your backend .env file.",
        });
      }

      if (usingGroq) {
        return res.status(401).json({
          error: "Invalid Groq API key. Check your backend .env file.",
        });
      }

      if (usingGemini) {
        return res.status(401).json({
          error: "Invalid Gemini API key. Check your backend .env file.",
        });
      }

      return res.status(401).json({
        error: "Invalid AI API key. Check your backend .env file.",
      });
    }

    if (status === 429) {
      const usingOpenAI =
        !!process.env.OPENAI_API_KEY &&
        process.env.OPENAI_API_KEY !== "your_openai_api_key_here";

      const usingGroq =
        !!process.env.GROQ_API_KEY &&
        process.env.GROQ_API_KEY !== "your_groq_api_key_here";

      const usingGemini =
        !!process.env.GEMINI_API_KEY &&
        process.env.GEMINI_API_KEY !== "your_gemini_api_key_here";

      if (usingOpenAI) {
        return res.status(429).json({
          error: "OpenAI rate limit reached. Please wait a moment.",
        });
      }

      if (usingGroq) {
        return res.status(429).json({
          error: "Groq rate limit reached. Please wait a moment.",
        });
      }

      if (usingGemini) {
        return res.status(429).json({
          error: "Gemini rate limit reached. Please wait a moment.",
        });
      }

      return res.status(429).json({
        error: "AI rate limit reached. Please wait a moment.",
      });
    }

    res.status(500).json({
      error:
        error.response?.data?.error?.message ||
        "Something went wrong. Please try again.",
    });
  }
});

// ── Budget Routes ───────────────────────────────────

let expenses = [];
let totalBudget = 0;

app.post("/api/budget/set", (req, res) => {
  totalBudget = parseFloat(req.body.budget) || 0;
  expenses = [];

  res.json({
    message: "Budget set!",
    totalBudget,
  });
});

app.post("/api/budget/add", (req, res) => {
  const { amount, category, description } = req.body;

  const amt = parseFloat(amount) || 0;

  expenses.push({
    id: Date.now(),
    amount: amt,
    category: category || "other",
    description: description || "Expense",
    timestamp: new Date().toISOString(),
  });

  const totalSpent = expenses.reduce((s, e) => s + e.amount, 0);

  const remaining = totalBudget - totalSpent;

  const percentUsed =
    totalBudget > 0
      ? ((totalSpent / totalBudget) * 100).toFixed(1)
      : 0;

  let alert = null;

  if (remaining < 0) {
    alert = `🚨 OVER BUDGET! Exceeded by ₹${Math.abs(remaining).toFixed(0)}!`;
  } else if (percentUsed > 80) {
    alert = `⚠️ ${percentUsed}% used! Only ₹${remaining.toFixed(0)} left!`;
  } else if (percentUsed > 60) {
    alert = `💡 ${percentUsed}% used. ₹${remaining.toFixed(0)} remaining.`;
  }

  res.json({
    expense: expenses[expenses.length - 1],
    totalSpent,
    remaining,
    percentUsed,
    alert,
  });
});

app.get("/api/budget/status", (req, res) => {
  const totalSpent = expenses.reduce((s, e) => s + e.amount, 0);

  const remaining = totalBudget - totalSpent;

  const percentUsed =
    totalBudget > 0
      ? ((totalSpent / totalBudget) * 100).toFixed(1)
      : 0;

  const byCategory = expenses.reduce((acc, e) => {
    acc[e.category] = (acc[e.category] || 0) + e.amount;
    return acc;
  }, {});

  res.json({
    totalBudget,
    totalSpent,
    remaining,
    percentUsed,
    byCategory,
    expenses,
  });
});

const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
  console.log(
    `✅ Travel Companion Backend running on port ${PORT}`
  );
});