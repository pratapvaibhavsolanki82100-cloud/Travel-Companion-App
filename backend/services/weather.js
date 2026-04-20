const axios = require("axios");

async function getWeather(city) {
  try {
    const openWeatherKey = process.env.WEATHER_API_KEY;
    const groqWeatherKey = process.env.GROQ_WEATHER_API_KEY || process.env.GROQ_API_KEY;
    const groqWeatherModel = process.env.GROQ_WEATHER_MODEL || "llama-3.1-8b-instant";

    const hasOpenWeatherKey = openWeatherKey && openWeatherKey !== "your_weather_api_key_here";
    const hasGroqWeatherKey = groqWeatherKey && groqWeatherKey !== "your_groq_weather_api_key_here";

    if (hasOpenWeatherKey) {
      const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(
        city
      )}&appid=${openWeatherKey}&units=metric`;

      const response = await axios.get(url);
      const data = response.data;

      const temp = Math.round(data.main.temp);
      const feels = Math.round(data.main.feels_like);
      const desc = data.weather[0].description;
      const humidity = data.main.humidity;

      return `${temp}°C (feels like ${feels}°C), ${desc}, humidity ${humidity}%`;
    }

    if (hasGroqWeatherKey) {
      const response = await axios.post(
        "https://api.groq.com/openai/v1/chat/completions",
        {
          model: groqWeatherModel,
          messages: [
            {
              role: "system",
              content: "You are a weather assistant. Provide the current weather for the requested city in short form.",
            },
            {
              role: "user",
              content: `Give the current weather for ${city} including temperature, condition, and humidity. Keep the answer short and factual.`,
            },
          ],
          temperature: 0.2,
          max_tokens: 80,
        },
        {
          headers: {
            Authorization: `Bearer ${groqWeatherKey}`,
            "Content-Type": "application/json",
          },
        }
      );

      return response.data.choices?.[0]?.message?.content?.trim() || "Weather data unavailable";
    }

    return "Weather data unavailable (add WEATHER_API_KEY or GROQ_WEATHER_API_KEY to .env)";

    const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(
      city
    )}&appid=${openWeatherKey}&units=metric`;

    const response = await axios.get(url);
    const data = response.data;

    const temp = Math.round(data.main.temp);
    const feels = Math.round(data.main.feels_like);
    const desc = data.weather[0].description;
    const humidity = data.main.humidity;

    return `${temp}°C (feels like ${feels}°C), ${desc}, humidity ${humidity}%`;
  } catch (error) {
    console.error("Weather fetch error:", error.message);
    return "Weather data unavailable";
  }
}

module.exports = { getWeather };