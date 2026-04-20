import React, { useState } from "react";
import UserProfile from "./components/UserProfile";
import ChatBox from "./components/ChatBox";
import BudgetTracker from "./components/BudgetTracker";
import WeatherBar from "./components/WeatherBar";
import MapView from "./components/MapView";

export default function App() {
  const [userProfile, setUserProfile] = useState({
    currentLocation: "",
    destination: "",
    budget: "moderate",
    companions: "solo",
    preferences: "",
    dietaryNeeds: "no restrictions",
    travelStyle: "flexible",
    accessibility: "none",
  });

  const [conversationHistory, setConversationHistory] = useState([]);
  const [weather, setWeather] = useState("");
  const [activeTab, setActiveTab] = useState("chat");

  const handleProfileUpdate = (updates) => {
    setUserProfile((prev) => ({ ...prev, ...updates }));
  };

  const handleNewMessage = (userMsg, aiMsg, newWeather) => {
    setConversationHistory((prev) => [
      ...prev,
      { role: "user", content: userMsg },
      { role: "assistant", content: aiMsg },
    ]);
    if (newWeather) setWeather(newWeather);
  };

  return (
    <div style={styles.app}>
      <header style={styles.header}>
        <div style={styles.headerLeft}>
          <span style={styles.logo}>🌍</span>
          <div>
            <h1 style={styles.title}>Travel Companion AI</h1>
            <p style={styles.subtitle}>Your real-time intelligent travel guide</p>
          </div>
        </div>
        {userProfile.destination && (
          <div style={styles.destBadge}>📍 {userProfile.destination}</div>
        )}
      </header>

      {weather && (
        <WeatherBar weather={weather} destination={userProfile.destination} />
      )}

      <nav style={styles.tabs}>
        {["profile", "chat", "budget", "map"].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            style={{
              ...styles.tab,
              ...(activeTab === tab ? styles.tabActive : {}),
            }}
          >
            {tab === "profile" && "👤 Profile"}
            {tab === "chat" && "💬 Chat"}
            {tab === "budget" && "💰 Budget"}
            {tab === "map" && "🗺️ Map"}
          </button>
        ))}
      </nav>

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
        {activeTab === "map" && <MapView />}
      </main>
    </div>
  );
}

const styles = {
  app: { minHeight: "100vh", display: "flex", flexDirection: "column", background: "#0f1117" },
  header: { background: "linear-gradient(135deg, #1a1d2e 0%, #16213e 100%)", padding: "16px 24px", display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: "1px solid #2d3159" },
  headerLeft: { display: "flex", alignItems: "center", gap: "12px" },
  logo: { fontSize: "32px" },
  title: { fontSize: "20px", fontWeight: "700", color: "#ffffff", margin: 0 },
  subtitle: { fontSize: "12px", color: "#6b7280", margin: 0 },
  destBadge: { background: "#1e3a5f", color: "#60a5fa", padding: "6px 12px", borderRadius: "20px", fontSize: "13px", fontWeight: "500", border: "1px solid #2563eb33" },
  tabs: { display: "flex", background: "#13151f", borderBottom: "1px solid #1f2335", padding: "0 16px", gap: "4px" },
  tab: { padding: "12px 20px", background: "none", border: "none", color: "#6b7280", cursor: "pointer", fontSize: "14px", fontWeight: "500", borderBottom: "2px solid transparent", transition: "all 0.2s" },
  tabActive: { color: "#60a5fa", borderBottom: "2px solid #3b82f6" },
  main: { flex: 1, overflow: "hidden", display: "flex", flexDirection: "column" },
};
