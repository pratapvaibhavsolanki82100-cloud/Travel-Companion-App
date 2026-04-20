import React from "react";

export default function UserProfile({ profile, onUpdate, onStartChat }) {
  const handleChange = (field, value) => onUpdate({ [field]: value });

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h2 style={styles.heading}>👤 Your Travel Profile</h2>
        <p style={styles.subtext}>This helps the AI give you personalized, real-time guidance</p>

        <section style={styles.section}>
          <h3 style={styles.sectionTitle}>📍 Locations</h3>
          <label style={styles.label}>Current Location *</label>
          <input style={styles.input} placeholder="e.g., Varanasi, Delhi..." value={profile.currentLocation} onChange={(e) => handleChange("currentLocation", e.target.value)} />
          <label style={styles.label}>Destination *</label>
          <input style={styles.input} placeholder="e.g., Agra, Jaipur, Goa..." value={profile.destination} onChange={(e) => handleChange("destination", e.target.value)} />
        </section>

        <section style={styles.section}>
          <h3 style={styles.sectionTitle}>🎒 Travel Details</h3>
          <label style={styles.label}>Budget Level</label>
          <select style={styles.select} value={profile.budget} onChange={(e) => handleChange("budget", e.target.value)}>
            <option value="low">💸 Low — Budget traveler</option>
            <option value="moderate">💰 Moderate — Mix of comfort and saving</option>
            <option value="high">💎 High — Comfort & quality first</option>
          </select>
          <label style={styles.label}>Travel Companions</label>
          <select style={styles.select} value={profile.companions} onChange={(e) => handleChange("companions", e.target.value)}>
            <option value="solo">🧍 Solo traveler</option>
            <option value="couple">👫 Couple</option>
            <option value="family">👨‍👩‍👧 Family with kids</option>
            <option value="elderly">🧓 With elderly members</option>
            <option value="group">👥 Group of friends</option>
          </select>
          <label style={styles.label}>Travel Style</label>
          <select style={styles.select} value={profile.travelStyle} onChange={(e) => handleChange("travelStyle", e.target.value)}>
            <option value="flexible">🌀 Flexible</option>
            <option value="planned">📋 Planned</option>
            <option value="adventure">🏔️ Adventure seeker</option>
            <option value="relaxed">🛋️ Relaxed</option>
            <option value="cultural">🏛️ Cultural explorer</option>
          </select>
        </section>

        <section style={styles.section}>
          <h3 style={styles.sectionTitle}>🍽️ Preferences</h3>
          <label style={styles.label}>Dietary Needs</label>
          <select style={styles.select} value={profile.dietaryNeeds} onChange={(e) => handleChange("dietaryNeeds", e.target.value)}>
            <option value="no restrictions">🍖 No restrictions</option>
            <option value="vegetarian">🥗 Vegetarian</option>
            <option value="vegan">🌱 Vegan</option>
            <option value="jain">🙏 Jain food</option>
            <option value="halal">☪️ Halal</option>
          </select>
          <label style={styles.label}>Interests</label>
          <textarea style={{ ...styles.input, height: "80px", resize: "vertical" }} placeholder="e.g., love temples, dislike crowds..." value={profile.preferences} onChange={(e) => handleChange("preferences", e.target.value)} />
          <label style={styles.label}>Accessibility Needs</label>
          <select style={styles.select} value={profile.accessibility} onChange={(e) => handleChange("accessibility", e.target.value)}>
            <option value="none">✅ None</option>
            <option value="wheelchair">♿ Wheelchair access</option>
            <option value="limited walking">🚶 Limited walking</option>
          </select>
        </section>

        <button
          style={{ ...styles.startBtn, opacity: profile.currentLocation && profile.destination ? 1 : 0.5 }}
          onClick={onStartChat}
          disabled={!profile.currentLocation || !profile.destination}
        >
          💬 Start Getting Guidance →
        </button>
        {(!profile.currentLocation || !profile.destination) && (
          <p style={styles.hint}>* Fill location and destination to begin</p>
        )}
      </div>
    </div>
  );
}

const styles = {
  container: { flex: 1, overflowY: "auto", padding: "20px", background: "#0f1117" },
  card: { maxWidth: "600px", margin: "0 auto", background: "#1a1d2e", borderRadius: "16px", padding: "24px", border: "1px solid #2d3159" },
  heading: { fontSize: "20px", fontWeight: "700", color: "#fff", marginBottom: "4px" },
  subtext: { fontSize: "13px", color: "#6b7280", marginBottom: "24px" },
  section: { marginBottom: "24px" },
  sectionTitle: { fontSize: "14px", fontWeight: "600", color: "#60a5fa", marginBottom: "12px", paddingBottom: "6px", borderBottom: "1px solid #1f2335" },
  label: { display: "block", fontSize: "13px", color: "#9ca3af", marginBottom: "6px", marginTop: "12px" },
  input: { width: "100%", background: "#0f1117", border: "1px solid #2d3159", borderRadius: "8px", padding: "10px 12px", color: "#e2e8f0", fontSize: "14px", outline: "none", fontFamily: "inherit" },
  select: { width: "100%", background: "#0f1117", border: "1px solid #2d3159", borderRadius: "8px", padding: "10px 12px", color: "#e2e8f0", fontSize: "14px", outline: "none" },
  startBtn: { width: "100%", background: "#2563eb", color: "#fff", border: "none", borderRadius: "10px", padding: "14px", cursor: "pointer", fontSize: "16px", fontWeight: "700", marginTop: "16px" },
  hint: { textAlign: "center", fontSize: "12px", color: "#6b7280", marginTop: "8px" },
};