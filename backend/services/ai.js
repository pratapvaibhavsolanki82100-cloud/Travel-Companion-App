const axios = require("axios");

function buildSystemPrompt(userProfile, weatherInfo) {
  const {
    currentLocation = "Unknown",
    destination = "Unknown",
    budget = "moderate",
    preferences = "no specific preferences",
    companions = "solo traveler",
    accessibility = "none",
    dietaryNeeds = "no restrictions",
    travelStyle = "flexible",
  } = userProfile;

  const now = new Date();
  const timeStr = now.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
  const dateStr = now.toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return `You are an advanced Travel Companion AI — a smart, real-time travel assistant.

CURRENT SITUATION:
- Date/Time: ${dateStr} at ${timeStr}
- Current Location: ${currentLocation}
- Destination: ${destination}
- Weather: ${weatherInfo || "Check locally"}

TRAVELER PROFILE:
- Budget: ${budget}
- Companions: ${companions}
- Travel Style: ${travelStyle}
- Preferences: ${preferences}
- Dietary Needs: ${dietaryNeeds}
- Accessibility Needs: ${accessibility}

YOUR JOB IS TO:
1. Give ONE clear "Do This NOW" action — not a list of options
2. Suggest only 2-3 nearby places (with short reasons)
3. Recommend 1-2 food options matching their diet and budget
4. Add 1-2 safety/weather/budget tips if relevant

STRICT RULES:
- Be concise and actionable — like a local guide texting you
- NO generic suggestions — always consider their profile
- If companions include kids/elderly → reduce walking, add rests
- If budget is low → always suggest free or cheap options first
- If time is late (after 8 PM) → suggest evening-safe activities only
- Warn if a place might be closed, crowded, or unsafe
- ALWAYS respond in this exact format:

🔥 **What You Should Do NOW**
[One clear immediate action]

📍 **Nearby Options**
- [Place 1] — [Short reason]
- [Place 2] — [Short reason]

🍜 **Food Suggestions**
- [Food option 1] — [Why it fits]
- [Food option 2] — [Why it fits]

⚠️ **Tips / Alerts**
- [Tip or alert]`;
}

async function getAIResponse(userMessage, userProfile, conversationHistory, weatherInfo) {
  const systemPrompt = buildSystemPrompt(userProfile, weatherInfo);

  const openaiApiKey = process.env.OPENAI_API_KEY;
  const groqApiKey = process.env.GROQ_API_KEY;
  const geminiApiKey = process.env.GEMINI_API_KEY;

  const hasValidOpenAIKey = openaiApiKey && openaiApiKey !== "your_openai_api_key_here";
  const hasValidGroqKey = groqApiKey && groqApiKey !== "your_groq_api_key_here";
  const hasValidGeminiKey = geminiApiKey && geminiApiKey !== "your_gemini_api_key_here";

  if (hasValidGroqKey) {
    const groqModel = process.env.GROQ_MODEL || "llama-3.3-70b-versatile";
    const messages = [
      { role: "system", content: systemPrompt },
      ...conversationHistory.slice(-10).map((m) => ({
        role: m.role === "assistant" ? "assistant" : "user",
        content: m.content,
      })),
      { role: "user", content: userMessage },
    ];

    console.log("Groq Model:", groqModel);
    const response = await axios.post(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        model: groqModel,
        messages,
        temperature: 0.7,
        max_tokens: 600,
      },
      {
        headers: {
          Authorization: `Bearer ${groqApiKey}`,
          "Content-Type": "application/json",
        },
      }
    );

    return response.data.choices?.[0]?.message?.content || "";
  }

  if (hasValidOpenAIKey) {
    const model = process.env.OPENAI_MODEL || "gpt-4o-mini";
    const messages = [
      { role: "system", content: systemPrompt },
      ...conversationHistory.slice(-10).map((m) => ({
        role: m.role === "assistant" ? "assistant" : "user",
        content: m.content,
      })),
      { role: "user", content: userMessage },
    ];

    const response = await axios.post(
      "https://api.openai.com/v1/chat/completions",
      {
        model,
        messages,
        temperature: 0.7,
        max_tokens: 600,
      },
      {
        headers: {
          Authorization: `Bearer ${openaiApiKey}`,
          "Content-Type": "application/json",
        },
      }
    );

    return response.data.choices?.[0]?.message?.content || "";
  }

  if (hasValidGeminiKey) {
    const history = conversationHistory.slice(-10).map((m) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }],
    }));

    const contents = [
      ...history,
      { role: "user", parts: [{ text: userMessage }] },
    ];

    const response = await axios.post(
      `https://generativelanguage.googleapis.com/v1beta/models/${process.env.GEMINI_MODEL || "gemini-2.0-flash"}:generateContent?key=${geminiApiKey}`,
      {
        system_instruction: { parts: [{ text: systemPrompt }] },
        contents,
        generationConfig: { maxOutputTokens: 600, temperature: 0.7 },
      },
      { headers: { "Content-Type": "application/json" } }
    );

    return response.data.candidates?.[0]?.content?.parts?.[0]?.text || "";
  }

  throw new Error(
    "Missing AI API key. Set OPENAI_API_KEY, GROQ_API_KEY, or GEMINI_API_KEY in .env with a real key, not the placeholder."
  );
}

module.exports = { getAIResponse };