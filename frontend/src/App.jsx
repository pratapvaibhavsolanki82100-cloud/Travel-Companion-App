import React, { useState } from "react";
import HomePage from "./components/HomePage";
import UserProfile from "./components/UserProfile";
import ChatBox from "./components/ChatBox";
import BudgetTracker from "./components/BudgetTracker";
import WeatherBar from "./components/WeatherBar";
import MapView from "./components/MapView";

const travelBgs = [
  "https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=1400&q=80",
  "https://images.unsplash.com/photo-1587474260584-136574528ed5?w=1400&q=80",
  "https://images.unsplash.com/photo-1477587458883-47145ed94245?w=1400&q=80",
  "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1400&q=80",
  "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=1400&q=80",
];

export default function App() {
  const [screen, setScreen]       = useState("home");
  const [activeTab, setActiveTab] = useState("chat");
  const [weather, setWeather]     = useState("");
  const [bgIndex, setBgIndex]     = useState(0);
  const [userProfile, setUserProfile] = useState({
    currentLocation: "",
    destination:     "",
    budget:          "moderate",
    companions:      "solo",
    preferences:     "",
    dietaryNeeds:    "no restrictions",
    travelStyle:     "flexible",
    accessibility:   "none",
    numberOfDays:    1,
    startDate:       "",
  });
  const [conversationHistory, setConversationHistory] = useState([]);

  const handleProfileUpdate = (updates) =>
    setUserProfile((prev) => ({ ...prev, ...updates }));

  const handleNewMessage = (userMsg, aiMsg, newWeather) => {
    setConversationHistory((prev) => [
      ...prev,
      { role: "user", content: userMsg },
      { role: "assistant", content: aiMsg },
    ]);
    if (newWeather) setWeather(newWeather);
  };

  // Change bg every 8 seconds
  React.useEffect(() => {
    const interval = setInterval(() => {
      setBgIndex((prev) => (prev + 1) % travelBgs.length);
    }, 8000);
    return () => clearInterval(interval);
  }, []);

  if (screen === "home") {
    return <HomePage onStart={() => setScreen("app")} />;
  }

  // Calculate trip end date
  const getEndDate = () => {
    if (!userProfile.startDate || !userProfile.numberOfDays) return null;
    const start = new Date(userProfile.startDate);
    const end   = new Date(start);
    end.setDate(start.getDate() + parseInt(userProfile.numberOfDays) - 1);
    return end.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
  };

  const tabs = [
    { id: "profile", icon: "👤", label: "Profile" },
    { id: "chat",    icon: "💬", label: "Chat" },
    { id: "budget",  icon: "💰", label: "Budget" },
    { id: "map",     icon: "🗺️", label: "Map" },
  ];

  return (
    <div style={styles.app}>

      {/* ── Travel Background ── */}
      <div style={{
        ...styles.globalBg,
        backgroundImage: `url(${travelBgs[bgIndex]})`,
      }} />
      <div style={styles.globalOverlay} />

      {/* ── Header ── */}
      <header style={styles.header}>
        <div
          style={styles.headerLeft}
          onClick={() => setScreen("home")}
          title="Go home"
        >
          <div style={styles.logoWrap}>
            <img
              src="/logo.png"
              alt="Logo"
              style={styles.logoImg}
              onError={(e) => {
                e.target.style.display = "none";
                e.target.nextSibling.style.display = "flex";
              }}
            />
            <div style={styles.logoFallback}>
              <span style={{ fontSize: "22px" }}>🛫</span>
            </div>
          </div>
          <div>
            <h1 style={styles.title}>
              Travel Companion <span style={styles.titleAI}>AI</span>
            </h1>
            <p style={styles.subtitle}>Smarter Trips. Better Experiences.</p>
          </div>
        </div>

        {/* ── Trip Info Badges ── */}
        <div style={styles.headerRight}>
          {userProfile.destination && (
            <div style={styles.destBadge}>
              <span>📍</span>
              <span>{userProfile.currentLocation} → {userProfile.destination}</span>
            </div>
          )}
          {userProfile.numberOfDays > 0 && (
            <div style={styles.daysBadge}>
              <span>📅</span>
              <span>{userProfile.numberOfDays} {userProfile.numberOfDays === 1 ? "Day" : "Days"}</span>
            </div>
          )}
          {userProfile.startDate && (
            <div style={styles.dateBadge}>
              <span>🗓️</span>
              <span>{new Date(userProfile.startDate).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</span>
              {getEndDate() && <span> → {getEndDate()}</span>}
            </div>
          )}
        </div>
      </header>

      {/* ── Weather Bar ── */}
      {weather && (
        <WeatherBar weather={weather} destination={userProfile.destination} />
      )}

      {/* ── Tab Navigation ── */}
      <nav style={styles.nav}>
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{
              ...styles.tab,
              ...(activeTab === tab.id ? styles.tabActive : {}),
            }}
          >
            <span>{tab.icon}</span>
            <span>{tab.label}</span>
          </button>
        ))}
      </nav>

      {/* ── Content ── */}
      <main style={styles.main}>
        {activeTab === "profile" && (
          <UserProfile
            profile={userProfile}
            onUpdate={handleProfileUpdate}
            onStartChat={() => setActiveTab("chat")}
          />
        )}
        {activeTab === "chat" && (
          <ChatBox
            userProfile={userProfile}
            conversationHistory={conversationHistory}
            onNewMessage={handleNewMessage}
          />
        )}
        {activeTab === "budget" && <BudgetTracker />}
        {activeTab === "map"    && <MapView userProfile={userProfile} />}
      </main>
    </div>
  );
}

const styles = {
 app: {
    minHeight: "100vh",
    display: "flex",
    flexDirection: "column",
    position: "relative",
    overflow: "hidden",
    gap: "0",
  },
  // ── Global Travel Background ──
  globalBg: {
    position: "fixed",
    top: 0, left: 0,
    right: 0, bottom: 0,
    backgroundSize: "cover",
    backgroundPosition: "center",
    transition: "background-image 2s ease-in-out",
    zIndex: 0,
    margin: 0,
    padding: 0,
  },
  globalOverlay: {
    position: "fixed",
    inset: 0,
    background: "linear-gradient(180deg, rgba(5,13,24,0.92) 0%, rgba(10,22,40,0.88) 100%)",
    zIndex: 1,
  },

  // ── Header ──
  header: {
    position: "relative",
    zIndex: 10,
    background: "rgba(10,22,40,0.8)",
    backdropFilter: "blur(20px)",
    WebkitBackdropFilter: "blur(20px)",
    padding: "10px 24px",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottom: "1px solid rgba(96,165,250,0.15)",
    boxShadow: "none",
    cursor: "pointer",
    flexWrap: "wrap",
    gap: "8px",
    marginBottom: "0",
  },
  headerLeft: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
  },
  logoWrap: {
    width: "52px", height: "52px",
    borderRadius: "14px",
    overflow: "hidden",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "linear-gradient(135deg, #0a1f3d, #1d4ed8)",
    border: "1px solid rgba(96,165,250,0.2)",
    boxShadow: "0 4px 16px rgba(37,99,235,0.3)",
    flexShrink: 0,
    position: "relative",
  },
  logoImg: {
    width: "100%", height: "100%",
    objectFit: "cover", borderRadius: "14px",
  },
  logoFallback: {
    display: "none",
    alignItems: "center",
    justifyContent: "center",
    width: "100%", height: "100%",
  },
  title: {
    fontSize: "18px", fontWeight: "700",
    color: "#fff",
    fontFamily: "'Playfair Display', serif",
    margin: 0, lineHeight: "1.2",
  },
  titleAI: { color: "#60a5fa", fontStyle: "italic" },
  subtitle: {
    fontSize: "10px",
    color: "rgba(148,163,184,0.7)",
    margin: 0,
    letterSpacing: "0.08em",
    textTransform: "uppercase",
  },
  headerRight: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    flexWrap: "wrap",
  },

  // Badges
  destBadge: {
    background: "rgba(37,99,235,0.2)",
    border: "1px solid rgba(96,165,250,0.3)",
    color: "#60a5fa",
    padding: "5px 12px",
    borderRadius: "20px",
    fontSize: "12px",
    fontWeight: "500",
    display: "flex",
    alignItems: "center",
    gap: "5px",
    backdropFilter: "blur(10px)",
  },
  daysBadge: {
    background: "rgba(16,185,129,0.15)",
    border: "1px solid rgba(16,185,129,0.3)",
    color: "#10b981",
    padding: "5px 12px",
    borderRadius: "20px",
    fontSize: "12px",
    fontWeight: "600",
    display: "flex",
    alignItems: "center",
    gap: "5px",
    backdropFilter: "blur(10px)",
  },
  dateBadge: {
    background: "rgba(245,158,11,0.15)",
    border: "1px solid rgba(245,158,11,0.3)",
    color: "#fbbf24",
    padding: "5px 12px",
    borderRadius: "20px",
    fontSize: "12px",
    fontWeight: "500",
    display: "flex",
    alignItems: "center",
    gap: "5px",
    backdropFilter: "blur(10px)",
  },

  // Nav
 nav: {
    position: "relative",
    zIndex: 10,
    display: "flex",
    background: "rgba(5,13,24,0.7)",
    backdropFilter: "blur(20px)",
    WebkitBackdropFilter: "blur(20px)",
    borderBottom: "1px solid rgba(96,165,250,0.1)",
    borderTop: "none",
    padding: "0 20px",
    gap: "4px",
    marginTop: "0",
  },
  tab: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    padding: "12px 16px",
    background: "none",
    border: "none",
    color: "rgba(148,163,184,0.7)",
    cursor: "pointer",
    fontSize: "13px",
    fontWeight: "500",
    borderBottom: "2px solid transparent",
    transition: "all 0.2s",
  },
  tabActive: {
    color: "#60a5fa",
    borderBottom: "2px solid #2563eb",
  },

  main: {
    position: "relative",
    zIndex: 5,
    flex: 1,
    overflow: "hidden",
    display: "flex",
    flexDirection: "column",
  },
};