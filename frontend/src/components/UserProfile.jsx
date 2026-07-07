import React from "react";

export default function UserProfile({ profile, onUpdate, onStartChat }) {
  const handleChange = (field, value) => onUpdate({ [field]: value });
  const isReady = profile.currentLocation && profile.destination;

  // Calculate end date
  const getEndDate = () => {
    if (!profile.startDate || !profile.numberOfDays) return null;
    const start = new Date(profile.startDate);
    const end   = new Date(start);
    end.setDate(start.getDate() + parseInt(profile.numberOfDays) - 1);
    return end.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>

        {/* ── Header ── */}
        <div style={styles.header}>
          <span style={styles.headerEmoji}>🗺️</span>
          <div>
            <h2 style={styles.heading}>Your Travel Profile</h2>
            <p style={styles.subtext}>Tell us about your journey for personalized AI guidance</p>
          </div>
        </div>

        {/* ── SECTION 1: Where ── */}
        <div style={styles.section}>
          <p style={styles.sectionLabel}>📍 WHERE ARE YOU GOING?</p>
          <div style={styles.row}>
            <div style={styles.field}>
              <label style={styles.label}>Current Location *</label>
              <div style={styles.inputBox}>
                <span style={styles.inputEmoji}>📌</span>
                <input
                  style={styles.input}
                  placeholder="e.g., Kanpur, Patna..."
                  value={profile.currentLocation}
                  onChange={(e) => handleChange("currentLocation", e.target.value)}
                />
              </div>
            </div>
            <div style={styles.arrowBox}>→</div>
            <div style={styles.field}>
              <label style={styles.label}>Destination *</label>
              <div style={styles.inputBox}>
                <span style={styles.inputEmoji}>🎯</span>
                <input
                  style={styles.input}
                  placeholder="e.g., Delhi, Goa..."
                  value={profile.destination}
                  onChange={(e) => handleChange("destination", e.target.value)}
                />
              </div>
            </div>
          </div>
        </div>

        {/* ── SECTION 2: Trip Duration ── */}
        <div style={styles.section}>
          <p style={styles.sectionLabel}>📅 HOW LONG IS YOUR TRIP?</p>

          <div style={styles.row}>
            {/* Start Date */}
            <div style={styles.field}>
              <label style={styles.label}>Start Date</label>
              <div style={styles.inputBox}>
                <span style={styles.inputEmoji}>🗓️</span>
                <input
                  style={styles.input}
                  type="date"
                  value={profile.startDate || ""}
                  onChange={(e) => handleChange("startDate", e.target.value)}
                  min={new Date().toISOString().split("T")[0]}
                />
              </div>
            </div>

            {/* End date display */}
            {profile.startDate && profile.numberOfDays && (
              <div style={styles.field}>
                <label style={styles.label}>End Date</label>
                <div style={styles.endDateBox}>
                  <span style={{ fontSize: "16px" }}>🏁</span>
                  <span style={styles.endDateText}>{getEndDate()}</span>
                </div>
              </div>
            )}
          </div>

          {/* Number of days buttons */}
          <label style={{ ...styles.label, marginTop: "14px", display: "block" }}>
            Number of Days
          </label>
          <div style={styles.daysGrid}>
            {[1, 2, 3, 4, 5, 6, 7, 10, 14, 21, 30].map((day) => (
              <button
                key={day}
                style={{
                  ...styles.dayBtn,
                  ...(profile.numberOfDays === day ? styles.dayBtnActive : {}),
                }}
                onClick={() => handleChange("numberOfDays", day)}
              >
                {day}d
              </button>
            ))}
          </div>

          {/* Trip summary */}
          {profile.numberOfDays && profile.startDate && (
            <div style={styles.tripSummary}>
              <span style={styles.tripSummaryIcon}>✈️</span>
              <span style={styles.tripSummaryText}>
                {profile.numberOfDays} day trip •{" "}
                {new Date(profile.startDate).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}{" "}
                → {getEndDate()}
              </span>
            </div>
          )}
          {profile.numberOfDays && !profile.startDate && (
            <div style={styles.tripSummary}>
              <span style={styles.tripSummaryIcon}>📅</span>
              <span style={styles.tripSummaryText}>
                {profile.numberOfDays} day trip planned
              </span>
            </div>
          )}
        </div>

        {/* ── SECTION 3: Who ── */}
        <div style={styles.section}>
          <p style={styles.sectionLabel}>👥 WHO IS TRAVELING?</p>
          <div style={styles.chipGroup}>
            {[
              { value: "solo",    icon: "🧍", label: "Solo" },
              { value: "couple",  icon: "👫", label: "Couple" },
              { value: "family",  icon: "👨‍👩‍👧", label: "Family" },
              { value: "elderly", icon: "🧓", label: "Elderly" },
              { value: "group",   icon: "👥", label: "Group" },
            ].map((item) => (
              <button
                key={item.value}
                style={{
                  ...styles.chip,
                  ...(profile.companions === item.value ? styles.chipActive : {}),
                }}
                onClick={() => handleChange("companions", item.value)}
              >
                <span style={{ fontSize: "20px" }}>{item.icon}</span>
                <span>{item.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* ── SECTION 4: Budget ── */}
        <div style={styles.section}>
          <p style={styles.sectionLabel}>💰 WHAT IS YOUR BUDGET?</p>
          <div style={styles.chipGroup}>
            {[
              { value: "low",      icon: "💸", label: "Low",      sub: "Budget traveler" },
              { value: "moderate", icon: "💰", label: "Moderate",  sub: "Mix of comfort" },
              { value: "high",     icon: "💎", label: "High",      sub: "Comfort first" },
            ].map((item) => (
              <button
                key={item.value}
                style={{
                  ...styles.budgetChip,
                  ...(profile.budget === item.value ? styles.chipActive : {}),
                }}
                onClick={() => handleChange("budget", item.value)}
              >
                <span style={{ fontSize: "24px" }}>{item.icon}</span>
                <span style={styles.budgetLabel}>{item.label}</span>
                <span style={styles.budgetSub}>{item.sub}</span>
              </button>
            ))}
          </div>
        </div>

        {/* ── CTA ── */}
        {!isReady && (
          <div style={styles.hint}>
            ⚠️ Please enter <strong>Current Location</strong> and <strong>Destination</strong>
          </div>
        )}

        <button
          style={{
            ...styles.startBtn,
            opacity: isReady ? 1 : 0.5,
            cursor: isReady ? "pointer" : "not-allowed",
          }}
          onClick={onStartChat}
          disabled={!isReady}
        >
          💬 Start Getting AI Guidance →
        </button>

      </div>
    </div>
  );
}

const styles = {
  container: {
    flex: 1, overflowY: "auto",
    padding: "20px",
  },
  card: {
    maxWidth: "620px", margin: "0 auto",
    background: "rgba(15,32,64,0.85)",
    backdropFilter: "blur(20px)",
    WebkitBackdropFilter: "blur(20px)",
    borderRadius: "20px", padding: "28px",
    border: "1px solid rgba(96,165,250,0.2)",
    boxShadow: "0 8px 32px rgba(0,0,0,0.4)",
  },

  // Header
  header: {
    display: "flex", gap: "14px",
    alignItems: "center", marginBottom: "28px",
  },
  headerEmoji: {
    width: "52px", height: "52px",
    background: "linear-gradient(135deg, #1d4ed8, #059669)",
    borderRadius: "14px",
    display: "flex", alignItems: "center",
    justifyContent: "center", fontSize: "24px",
    flexShrink: 0,
  },
  heading: {
    fontSize: "20px", fontWeight: "700",
    color: "#fff", margin: 0,
    fontFamily: "'Playfair Display', serif",
  },
  subtext: { fontSize: "13px", color: "rgba(148,163,184,0.8)", margin: 0 },

  // Sections
  section: { marginBottom: "24px" },
  sectionLabel: {
    fontSize: "11px", fontWeight: "600",
    color: "#60a5fa",
    letterSpacing: "0.08em",
    marginBottom: "12px",
    paddingBottom: "8px",
    borderBottom: "1px solid rgba(96,165,250,0.15)",
  },

  // Location row
  row: {
    display: "flex", gap: "10px",
    alignItems: "center", flexWrap: "wrap",
  },
  field: { flex: 1, minWidth: "160px" },
  label: {
    display: "block", fontSize: "11px",
    color: "rgba(148,163,184,0.7)", marginBottom: "6px",
  },
  inputBox: { position: "relative", display: "flex", alignItems: "center" },
  inputEmoji: { position: "absolute", left: "12px", fontSize: "14px" },
  input: {
    width: "100%",
    background: "rgba(10,22,40,0.6)",
    border: "1px solid rgba(96,165,250,0.2)",
    borderRadius: "10px", padding: "11px 12px 11px 36px",
    color: "#e2e8f0", fontSize: "14px",
    outline: "none", fontFamily: "inherit",
  },
  arrowBox: {
    color: "#60a5fa", fontSize: "20px",
    fontWeight: "700", marginTop: "20px",
    flexShrink: 0,
  },

  // End date display
  endDateBox: {
    display: "flex", alignItems: "center", gap: "8px",
    background: "rgba(16,185,129,0.1)",
    border: "1px solid rgba(16,185,129,0.3)",
    borderRadius: "10px", padding: "11px 14px",
  },
  endDateText: {
    fontSize: "14px", fontWeight: "600",
    color: "#10b981",
  },

  // Days grid
  daysGrid: {
    display: "flex", gap: "8px",
    flexWrap: "wrap", marginTop: "8px",
  },
  dayBtn: {
    width: "44px", height: "40px",
    background: "rgba(10,22,40,0.6)",
    border: "1px solid rgba(96,165,250,0.15)",
    borderRadius: "8px",
    color: "rgba(148,163,184,0.8)",
    cursor: "pointer", fontSize: "12px", fontWeight: "500",
    display: "flex", alignItems: "center", justifyContent: "center",
    transition: "all 0.2s",
  },
  dayBtnActive: {
    background: "rgba(37,99,235,0.25)",
    border: "1px solid rgba(96,165,250,0.6)",
    color: "#60a5fa",
    fontWeight: "700",
  },

  // Trip summary
  tripSummary: {
    display: "flex", alignItems: "center", gap: "8px",
    background: "rgba(37,99,235,0.1)",
    border: "1px solid rgba(96,165,250,0.2)",
    borderRadius: "10px", padding: "10px 14px",
    marginTop: "12px",
  },
  tripSummaryIcon: { fontSize: "16px" },
  tripSummaryText: {
    fontSize: "13px", color: "#93c5fd", fontWeight: "500",
  },

  // Chips
  chipGroup: { display: "flex", gap: "10px", flexWrap: "wrap" },
  chip: {
    display: "flex", flexDirection: "column",
    alignItems: "center", gap: "4px",
    background: "rgba(10,22,40,0.6)",
    border: "1px solid rgba(96,165,250,0.15)",
    color: "rgba(148,163,184,0.8)",
    padding: "10px 16px", borderRadius: "12px",
    cursor: "pointer", fontSize: "12px", fontWeight: "500",
    transition: "all 0.2s", minWidth: "70px",
  },
  budgetChip: {
    display: "flex", flexDirection: "column",
    alignItems: "center", gap: "4px",
    background: "rgba(10,22,40,0.6)",
    border: "1px solid rgba(96,165,250,0.15)",
    color: "rgba(148,163,184,0.8)",
    padding: "14px 20px", borderRadius: "12px",
    cursor: "pointer", transition: "all 0.2s",
    flex: 1, minWidth: "100px",
  },
  chipActive: {
    background: "rgba(37,99,235,0.2)",
    border: "1px solid rgba(96,165,250,0.6)",
    color: "#60a5fa",
  },
  budgetLabel: { fontSize: "14px", fontWeight: "600", color: "#fff" },
  budgetSub: { fontSize: "11px", color: "rgba(148,163,184,0.6)" },

  // CTA
  hint: {
    background: "rgba(245,158,11,0.1)",
    border: "1px solid rgba(245,158,11,0.2)",
    color: "#fbbf24",
    padding: "10px 14px", borderRadius: "8px",
    fontSize: "13px", marginBottom: "12px",
  },
  startBtn: {
    width: "100%",
    background: "linear-gradient(135deg, #2563eb, #1d4ed8)",
    color: "#fff", border: "none",
    borderRadius: "12px", padding: "15px",
    fontSize: "16px", fontWeight: "600",
    boxShadow: "0 4px 16px rgba(37,99,235,0.3)",
    transition: "opacity 0.2s",
  },
};