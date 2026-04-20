import React from "react";

export default function WeatherBar({ weather, destination }) {
  if (!weather) return null;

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

  return (
    <div style={styles.bar}>
      <span style={styles.emoji}>{getEmoji(weather)}</span>
      <span style={styles.dest}>{destination}:</span>
      <span style={styles.info}>{weather}</span>
    </div>
  );
}

const styles = {
  bar: { background: "#0c1929", borderBottom: "1px solid #1e3a5f", padding: "6px 20px", display: "flex", alignItems: "center", gap: "8px", fontSize: "13px" },
  emoji: { fontSize: "16px" },
  dest: { color: "#60a5fa", fontWeight: "600" },
  info: { color: "#9ca3af" },
};