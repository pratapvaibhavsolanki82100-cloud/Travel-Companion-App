// ============================================
// TRAVEL COMPANION AI - HomePage.jsx
// Beautiful landing page with travel theme
// ============================================

import React, { useEffect, useState } from "react";

const destinations = ["Agra", "Jaipur", "Goa", "Varanasi", "Shimla", "Manali", "Kerala", "Udaipur"];
const features = [
  { icon: "🔥", title: "Real-Time Guidance", desc: "Get instant 'Do This NOW' advice based on your location and time" },
  { icon: "🧠", title: "AI Personalization", desc: "Adapts to your budget, diet, companions and travel style" },
  { icon: "🌦️", title: "Weather Aware", desc: "Plans change automatically based on live weather conditions" },
  { icon: "💰", title: "Budget Tracking", desc: "Live expense tracking with overspend alerts" },
  { icon: "♿", title: "Comfort Mode", desc: "Special planning for elderly, kids and accessibility needs" },
  { icon: "🚨", title: "Safety Intelligence", desc: "Real-time safety tips and trusted place recommendations" },
];

export default function HomePage({ onStart }) {
  const [currentDest, setCurrentDest] = useState(0);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const interval = setInterval(() => {
      setVisible(false);
      setTimeout(() => {
        setCurrentDest((prev) => (prev + 1) % destinations.length);
        setVisible(true);
      }, 400);
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div style={styles.page}>

      {/* ── Hero Section ── */}
      <section style={styles.hero}>
        {/* Background decoration */}
        <div style={styles.heroBg} />
        <div style={styles.heroOrb1} />
        <div style={styles.heroOrb2} />

        {/* Logo */}
        <div style={styles.heroLogo}>
          <div style={styles.logoBadge}>
            <div style={styles.logoIcon}>
              <span style={styles.logoPlane}>✈️</span>
            </div>
            <div style={styles.logoChip}>AI</div>
          </div>
          <div style={styles.logoLabel}>Travel Companion</div>
        </div>

        {/* Headline */}
        <h1 style={styles.heroTitle}>
          Your AI Travel Companion
        </h1>

        {/* Animated destination */}
        <div style={styles.destRow}>
          <span style={styles.destLabel}>Now guiding travelers to</span>
          <span style={{ ...styles.destName, opacity: visible ? 1 : 0, transition: "opacity 0.3s" }}>
            {destinations[currentDest]}
          </span>
        </div>

        {/* Subtitle */}
        <p style={styles.heroSubtitle}>
          Not just a trip planner — a real-time AI guide that tells you exactly
          what to do, where to eat, and how to stay safe. Every moment. Every city.
        </p>

        {/* CTA Buttons */}
        <div style={styles.ctaRow}>
          <button style={styles.ctaPrimary} onClick={onStart}>
            🚀 Start Your Journey
          </button>
          <button style={styles.ctaSecondary} onClick={onStart}>
            👀 See How It Works
          </button>
        </div>

        {/* Stats */}
        <div style={styles.statsRow}>
          {[
            { num: "Real-Time", label: "Live Guidance" },
            { num: "100%", label: "Personalized" },
            { num: "Free", label: "To Use" },
            { num: "AI", label: "Powered" },
          ].map((stat, i) => (
            <div key={i} style={styles.stat}>
              <span style={styles.statNum}>{stat.num}</span>
              <span style={styles.statLabel}>{stat.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* ── How It Works ── */}
      <section style={styles.section}>
        <h2 style={styles.sectionTitle}>How It Works</h2>
        <p style={styles.sectionSub}>3 simple steps to smarter travel</p>

        <div style={styles.stepsRow}>
          {[
            { step: "01", icon: "👤", title: "Set Your Profile", desc: "Tell us your location, destination, budget and preferences" },
            { step: "02", icon: "💬", title: "Ask Anything", desc: "Chat with your AI companion about what to do right now" },
            { step: "03", icon: "🎯", title: "Get Guided", desc: "Receive instant, personalized, real-time travel advice" },
          ].map((item, i) => (
            <div key={i} style={styles.stepCard}>
              <div style={styles.stepNumber}>{item.step}</div>
              <div style={styles.stepIcon}>{item.icon}</div>
              <h3 style={styles.stepTitle}>{item.title}</h3>
              <p style={styles.stepDesc}>{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Features ── */}
      <section style={{ ...styles.section, background: "rgba(15,32,64,0.5)" }}>
        <h2 style={styles.sectionTitle}>Why Travel Companion AI?</h2>
        <p style={styles.sectionSub}>Everything other travel apps are missing</p>

        <div style={styles.featuresGrid}>
          {features.map((f, i) => (
            <div key={i} style={styles.featureCard}>
              <span style={styles.featureIcon}>{f.icon}</span>
              <h3 style={styles.featureTitle}>{f.title}</h3>
              <p style={styles.featureDesc}>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Final CTA ── */}
      <section style={styles.finalCta}>
        <h2 style={styles.finalTitle}>Ready to Travel Smarter?</h2>
        <p style={styles.finalSub}>Your AI guide is ready. Where are you going?</p>
        <button style={styles.ctaPrimary} onClick={onStart}>
          <span style={styles.ctaLogoBadge}>
            <span style={styles.ctaLogoIcon}>✈️</span>
            <span style={styles.ctaLogoText}>AI</span>
          </span>
          Start Now — It's Free
        </button>
      </section>

      {/* ── Footer ── */}
      <footer style={styles.footer}>
        <span>🌍 Travel Companion AI</span>
        <span style={{ color: "var(--text-muted)" }}>Built with React + Node.js + Gemini AI</span>
      </footer>
    </div>
  );
}

const styles = {
  page: { minHeight: "100vh", display: "flex", flexDirection: "column" },

  // Hero
  hero: {
    position: "relative",
    padding: "80px 24px 60px",
    textAlign: "center",
    overflow: "hidden",
    display: "flex", flexDirection: "column", alignItems: "center",
  },
  heroBg: {
    position: "absolute", inset: 0,
    background: "linear-gradient(180deg, #061020 0%, #0a1628 60%, transparent 100%)",
    zIndex: 0,
  },
  heroOrb1: {
    position: "absolute", top: "-100px", left: "10%",
    width: "500px", height: "500px", borderRadius: "50%",
    background: "radial-gradient(circle, rgba(37,99,235,0.15) 0%, transparent 70%)",
    zIndex: 0,
  },
  heroOrb2: {
    position: "absolute", top: "-50px", right: "10%",
    width: "400px", height: "400px", borderRadius: "50%",
    background: "radial-gradient(circle, rgba(5,150,105,0.1) 0%, transparent 70%)",
    zIndex: 0,
  },
  heroLogo: { position: "relative", zIndex: 1, marginBottom: "24px", display: "flex", flexDirection: "column", alignItems: "center", gap: "10px" },
  logoBadge: {
    display: "inline-flex",
    alignItems: "center",
    gap: "12px",
    padding: "14px 18px",
    borderRadius: "999px",
    background: "rgba(255,255,255,0.05)",
    border: "1px solid rgba(255,255,255,0.12)",
    boxShadow: "0 20px 40px rgba(0,0,0,0.14)",
  },
  logoIcon: {
    width: "60px",
    height: "60px",
    borderRadius: "22px",
    display: "grid",
    placeItems: "center",
    background: "linear-gradient(135deg, #1d4ed8, #0ea5e9)",
    color: "#fff",
    fontSize: "28px",
  },
  logoPlane: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
    height: "100%",
  },
  logoChip: {
    minWidth: "48px",
    padding: "10px 14px",
    borderRadius: "999px",
    background: "rgba(31,41,55,0.9)",
    color: "#fff",
    fontSize: "14px",
    fontWeight: "700",
    letterSpacing: "0.04em",
    textAlign: "center",
  },
  logoLabel: {
    color: "#fff",
    fontSize: "18px",
    fontWeight: "700",
    letterSpacing: "0.01em",
  },
  heroTitle: {
    position: "relative", zIndex: 1,
    fontSize: "clamp(28px, 5vw, 52px)",
    fontWeight: "700",
    fontFamily: "'Playfair Display', serif",
    color: "#fff",
    marginBottom: "16px",
    lineHeight: "1.2",
    maxWidth: "700px",
  },
  destRow: {
    position: "relative", zIndex: 1,
    display: "flex", alignItems: "center", gap: "10px",
    marginBottom: "20px", flexWrap: "wrap", justifyContent: "center",
  },
  destLabel: { color: "var(--text-secondary)", fontSize: "16px" },
  destName: {
    color: "var(--sand-light)",
    fontSize: "18px", fontWeight: "700",
    background: "rgba(245,158,11,0.1)",
    border: "1px solid rgba(245,158,11,0.3)",
    padding: "4px 14px", borderRadius: "20px",
  },
  heroSubtitle: {
    position: "relative", zIndex: 1,
    color: "var(--text-secondary)",
    fontSize: "16px", lineHeight: "1.7",
    maxWidth: "560px", marginBottom: "36px",
  },
  ctaRow: {
    position: "relative", zIndex: 1,
    display: "flex", gap: "12px",
    flexWrap: "wrap", justifyContent: "center",
    marginBottom: "48px",
  },
  ctaPrimary: {
    background: "linear-gradient(135deg, #2563eb, #1d4ed8)",
    color: "#fff", border: "none",
    padding: "14px 32px", borderRadius: "12px",
    fontSize: "16px", fontWeight: "600",
    cursor: "pointer",
    boxShadow: "0 4px 20px rgba(37,99,235,0.4)",
    transition: "transform 0.2s",
    display: "inline-flex",
    alignItems: "center",
    gap: "10px",
  },
  ctaLogoBadge: {
    display: "inline-flex",
    alignItems: "center",
    gap: "8px",
    padding: "8px 10px",
    borderRadius: "999px",
    background: "rgba(255,255,255,0.12)",
  },
  ctaLogoIcon: {
    fontSize: "18px",
  },
  ctaLogoText: {
    fontSize: "13px",
    color: "#fff",
    fontWeight: "700",
    letterSpacing: "0.04em",
  },
  ctaSecondary: {
    background: "rgba(255,255,255,0.05)",
    color: "var(--text-primary)",
    border: "1px solid rgba(255,255,255,0.15)",
    padding: "14px 32px", borderRadius: "12px",
    fontSize: "16px", fontWeight: "500",
    cursor: "pointer",
  },
  statsRow: {
    position: "relative", zIndex: 1,
    display: "flex", gap: "32px",
    flexWrap: "wrap", justifyContent: "center",
  },
  stat: { display: "flex", flexDirection: "column", alignItems: "center", gap: "4px" },
  statNum: { fontSize: "22px", fontWeight: "700", color: "var(--horizon)" },
  statLabel: { fontSize: "11px", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.05em" },

  // Sections
  section: { padding: "60px 24px", maxWidth: "1100px", margin: "0 auto", width: "100%" },
  sectionTitle: {
    fontSize: "clamp(22px, 3vw, 32px)",
    fontWeight: "700",
    fontFamily: "'Playfair Display', serif",
    color: "#fff", textAlign: "center", marginBottom: "8px",
  },
  sectionSub: { color: "var(--text-muted)", textAlign: "center", marginBottom: "40px", fontSize: "15px" },

  // Steps
  stepsRow: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "20px" },
  stepCard: {
    background: "var(--card-bg)",
    border: "1px solid var(--card-border)",
    borderRadius: "16px", padding: "28px 24px",
    textAlign: "center",
    position: "relative", overflow: "hidden",
  },
  stepNumber: {
    position: "absolute", top: "16px", right: "16px",
    fontSize: "36px", fontWeight: "800",
    color: "rgba(96,165,250,0.1)",
    fontFamily: "'Playfair Display', serif",
  },
  stepIcon: { fontSize: "36px", marginBottom: "12px" },
  stepTitle: { fontSize: "16px", fontWeight: "600", color: "#fff", marginBottom: "8px" },
  stepDesc: { fontSize: "13px", color: "var(--text-secondary)", lineHeight: "1.6" },

  // Features
  featuresGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "16px" },
  featureCard: {
    background: "rgba(10,22,40,0.6)",
    border: "1px solid rgba(96,165,250,0.1)",
    borderRadius: "14px", padding: "24px",
    display: "flex", flexDirection: "column", gap: "8px",
    transition: "border-color 0.2s",
  },
  featureIcon: { fontSize: "28px" },
  featureTitle: { fontSize: "15px", fontWeight: "600", color: "#fff" },
  featureDesc: { fontSize: "13px", color: "var(--text-secondary)", lineHeight: "1.6" },

  // Final CTA
  finalCta: {
    padding: "80px 24px",
    textAlign: "center",
    background: "linear-gradient(135deg, rgba(37,99,235,0.08) 0%, rgba(5,150,105,0.06) 100%)",
    borderTop: "1px solid rgba(96,165,250,0.1)",
  },
  finalTitle: {
    fontSize: "clamp(24px, 4vw, 40px)",
    fontWeight: "700",
    fontFamily: "'Playfair Display', serif",
    color: "#fff", marginBottom: "12px",
  },
  finalSub: { color: "var(--text-secondary)", marginBottom: "32px", fontSize: "16px" },

  // Footer
  footer: {
    padding: "20px 24px",
    display: "flex", justifyContent: "space-between", alignItems: "center",
    flexWrap: "wrap", gap: "8px",
    borderTop: "1px solid rgba(96,165,250,0.08)",
    fontSize: "13px", color: "var(--text-secondary)",
  },
};
