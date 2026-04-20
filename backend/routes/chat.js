const express = require("express");
const router = express.Router();
const { getAIResponse } = require("../services/ai");
const { getWeather } = require("../services/weather");

router.post("/", async (req, res) => {
  try {
    const { message, userProfile, conversationHistory = [] } = req.body;

    if (!message || message.trim() === "") {
      return res.status(400).json({ error: "Message cannot be empty" });
    }

    const locationForWeather =
      userProfile?.destination || userProfile?.currentLocation;
    let weatherInfo = "Not available";

    if (locationForWeather) {
      weatherInfo = await getWeather(locationForWeather);
    }

    const aiReply = await getAIResponse(
      message,
      userProfile || {},
      conversationHistory,
      weatherInfo
    );

    res.json({
      reply: aiReply,
      weather: weatherInfo,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Chat route error:", error.message);

    const status = error.response?.status;
    const usingOpenAI = !!process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY !== "your_openai_api_key_here";
    const usingGroq = !!process.env.GROQ_API_KEY && process.env.GROQ_API_KEY !== "your_groq_api_key_here";
    const usingGemini = !!process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== "your_gemini_api_key_here";

    if (status === 401) {
      if (usingOpenAI) {
        return res.status(401).json({ error: "Invalid OpenAI API key. Check your backend .env file." });
      }
      if (usingGroq) {
        return res.status(401).json({ error: "Invalid Groq API key. Check your backend .env file." });
      }
      if (usingGemini) {
        return res.status(401).json({ error: "Invalid Gemini API key. Check your backend .env file." });
      }
      return res.status(401).json({ error: "Invalid AI API key. Check your backend .env file." });
    }
    if (status === 429) {
      if (usingOpenAI) {
        return res.status(429).json({ error: "OpenAI rate limit reached. Please wait a moment." });
      }
      if (usingGroq) {
        return res.status(429).json({ error: "Groq rate limit reached. Please wait a moment." });
      }
      if (usingGemini) {
        return res.status(429).json({ error: "Gemini rate limit reached. Please wait a moment." });
      }
      return res.status(429).json({ error: "AI rate limit reached. Please wait a moment." });
    }

    res.status(500).json({ error: error.response?.data?.error?.message || "Something went wrong. Please try again." });
  }
});

module.exports = router;