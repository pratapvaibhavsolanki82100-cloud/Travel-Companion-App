// ============================================
// TRAVEL COMPANION AI - WeatherBar.jsx (Redesigned, hardened)
// ============================================

import React from "react";

export default function WeatherBar({ weather, destination }) {
  if (!weather) return null;

  // Coerce to a display string no matter what shape `weather` arrives in
  const weatherText =
    typeof weather === "string"
      ? weather
      : weather?.condition
      ? `${weather.condition}${weather.temp !== undefined ? `, ${weather.temp}°C` : ""}`
      : String(weather);

  if (!weatherText.trim()) return null; // guard against blank/whitespace-only data

  const getEmoji = (text) => {
    const t = text.toLowerCase();
    if (t.includes("rain") || t.includes("drizzle")) return "🌧️";
    if (t.includes("cloud")) return "⛅";
    if (t.includes("clear") || t.includes("sunny")) return "☀️";
    if (t.includes("snow")) return "❄️";
    if (t.includes("thunder") || t.includes("storm")) return "⛈️";
    if (t.includes("fog") || t.includes("mist") || t.includes("haze")) return "🌫️";
    return "🌤️";
  };

  const getWeatherTip = (text) => {
    const t = text.toLowerCase();
    if (t.includes("rain")) return "Carry an umbrella!";
    if (t.includes("clear") || t.includes("sunny")) return "Great day to explore!";
    if (t.includes("cloud")) return "Pleasant weather for sightseeing";
    if (t.includes("thunder")) return "Stay indoors if possible";
    if (t.includes("fog") || t.includes("haze")) return "Visibility may be low";
    return "Check local conditions";
  };

  return (
    <div style={styles.bar}>
      <div style={styles.left}>
        <span style={styles.emoji}>{getEmoji(weatherText)}</span>
        <div>
          {destination && <span style={styles.dest}>{destination}</span>}
          <span style={styles.info}>{weatherText}</span>
        </div>
      </div>
      <div style={styles.tip}>
        💡 {getWeatherTip(weatherText)}
      </div>
    </div>
  );
}

const styles = {
  bar: {
    position: "relative",
    zIndex: 10,
    background: "linear-gradient(135deg, rgba(10,22,40,0.95), rgba(15,36,71,0.95))",
    borderBottom: "1px solid rgba(96,165,250,0.15)",
    padding: "8px 24px",
    margin: 0,
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: "8px",
  },
  left: { display: "flex", alignItems: "center", gap: "10px" },
  emoji: { fontSize: "20px" },
  dest: {
    color: "var(--horizon, #60a5fa)",
    fontWeight: "600",
    fontSize: "13px",
    marginRight: "8px",
  },
  info: { color: "var(--text-secondary, #cbd5e1)", fontSize: "13px" },
  tip: {
    color: "var(--sand-light, #fbbf24)",
    fontSize: "12px",
    background: "rgba(245,158,11,0.08)",
    border: "1px solid rgba(245,158,11,0.15)",
    padding: "4px 12px",
    borderRadius: "20px",
  },
};
