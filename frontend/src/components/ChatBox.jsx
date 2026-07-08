import React, { useState, useRef, useEffect } from "react";
import axios from "axios";

const quickPrompts = [
  { icon: "🔥", text: "What should I do right now?" },
  { icon: "🍜", text: "Suggest food matching my diet" },
  { icon: "📅", text: "Plan my day based on my profile" },
  { icon: "💰", text: "What can I do within my budget?" },
  { icon: "🚨", text: "Is it safe where I am?" },
  { icon: "🌙", text: "Best evening activity for me?" },
];

const travelBgs = [
  "https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=1200&q=80",
  "https://images.unsplash.com/photo-1587474260584-136574528ed5?w=1200&q=80",
  "https://images.unsplash.com/photo-1477587458883-47145ed94245?w=1200&q=80",
  "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1200&q=80",
  "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=1200&q=80",
];

function BotAvatar() {
  const [imgError, setImgError] = useState(false);
  return (
    <div style={styles.aiAvatar}>
      {!imgError ? (
        <img
          src="/bot.png"
          alt="AI Bot"
          style={styles.botImg}
          onError={() => setImgError(true)}
        />
      ) : (
        <span style={{ fontSize: "28px" }}>🤖</span>
      )}
    </div>
  );
}

export default function ChatBox({ userProfile, conversationHistory, onNewMessage }) {
  const [input, setInput]             = useState("");
  const getWelcomeMessage = () => {
    if (userProfile?.currentLocation && userProfile?.destination) {
      const days  = userProfile.numberOfDays ? `${userProfile.numberOfDays} day ` : "";
      const comp  = userProfile.companions === "solo" ? "Solo traveler" :
                    userProfile.companions === "couple" ? "Couple" :
                    userProfile.companions === "family" ? "Family" :
                    userProfile.companions === "elderly" ? "With elderly" : "Group";
      return `👋 Hello! I'm your Travel Companion AI.\n\n📋 I can see your profile:\n• 📍 ${userProfile.currentLocation} → ${userProfile.destination}\n• 👥 ${comp}\n• 💰 ${userProfile.budget} budget\n• 🍽️ ${userProfile.dietaryNeeds}\n${userProfile.numberOfDays ? `• 📅 ${days}trip` : ""}\n\n🔥 I know everything about your trip! Ask me anything and I'll give you personalized advice!`;
    }
    return "👋 Hello! I'm your Travel Companion AI.\n\nSet up your **Profile** first — tell me where you are and where you're headed. Then ask me anything!\n\n🔥 I'll tell you exactly what to do RIGHT NOW.";
  };

  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content: getWelcomeMessage(),
    },
  ]);
  const [loading, setLoading]         = useState(false);
  const [error, setError]             = useState("");
  const [isListening, setIsListening] = useState(false);
  const [bgIndex, setBgIndex]         = useState(0);
  const bottomRef      = useRef(null);
  const recognitionRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  useEffect(() => {
    const interval = setInterval(() => {
      setBgIndex((prev) => (prev + 1) % travelBgs.length);
    }, 10000);
    return () => clearInterval(interval);
  }, []);

  const startListening = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { alert("Use Chrome browser for voice input!"); return; }
    const recognition = new SR();
    recognition.lang = "en-IN";
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.onstart  = () => setIsListening(true);
    recognition.onresult = (e) => { setInput(e.results[0][0].transcript); setIsListening(false); };
    recognition.onerror = () => setIsListening(false);
    recognition.onend   = () => setIsListening(false);
    recognitionRef.current = recognition;
    recognition.start();
  };

  const stopListening = () => {
    recognitionRef.current?.stop();
    setIsListening(false);
  };

  const sendMessage = async (text) => {
    const trimmed = (text || input).trim();
    if (!trimmed || loading) return;
    if (!userProfile.currentLocation || !userProfile.destination) {
      setError("⚠️ Please fill in your Profile first!");
      return;
    }
    setError("");
    setMessages((prev) => [...prev, { role: "user", content: trimmed }]);
    setInput("");
    setLoading(true);
    try {
      const response = await axios.post(
  "https://travel-companion-ai-backend.onrender.com/api/chat",
  {
    message: trimmed,
    userProfile,
    conversationHistory,
  }
);
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: response.data.reply },
      ]);
      onNewMessage(trimmed, response.data.reply, response.data.weather);
    } catch (err) {
      setError(err.response?.data?.error || "Failed to reach AI. Is backend running?");
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const formatMessage = (text) =>
    text.split("\n").map((line, i) => {
      if (line.startsWith("🔥") || line.startsWith("📍") || line.startsWith("🍜") || line.startsWith("⚠️")) {
        return <div key={i} style={styles.msgSection}><span style={styles.sectionTitle}>{line}</span></div>;
      }
      if (line.startsWith("•")) {
        return <div key={i} style={styles.bulletLine}><span style={styles.bullet}>▸</span><span>{line.replace("•", "").trim()}</span></div>;
      }
      if (line.includes("**")) {
        return <div key={i} style={styles.boldLine}>{line.replace(/\*\*/g, "")}</div>;
      }
      if (line.trim() === "") return <div key={i} style={{ height: "6px" }} />;
      return <div key={i} style={styles.normalLine}>{line}</div>;
    });

  return (
    <div style={styles.wrapper}>
      <div style={{ ...styles.bgImage, backgroundImage: `url(${travelBgs[bgIndex]})` }} />
      <div style={styles.bgOverlay} />
      <div style={styles.container}>

        {(!userProfile.currentLocation || !userProfile.destination) && (
          <div style={styles.reminderBanner}>
            👤 Set up your <strong style={{ color: "#fff" }}>Profile</strong> first to get personalized travel guidance!
          </div>
        )}

        <div style={styles.messageList}>
          {messages.map((msg, i) => (
            <div key={i} style={{ ...styles.messageRow, justifyContent: msg.role === "user" ? "flex-end" : "flex-start" }}>
              {msg.role === "assistant" && <BotAvatar />}
              <div style={msg.role === "user" ? styles.userBubble : styles.aiBubble}>
                {msg.role === "assistant" ? formatMessage(msg.content) : msg.content}
              </div>
              {msg.role === "user" && (
                <div style={styles.userAvatar}>
                  {userProfile.companions === "family" ? "👨‍👩‍👧"
                    : userProfile.companions === "couple" ? "👫"
                    : userProfile.companions === "elderly" ? "🧓"
                    : userProfile.companions === "group" ? "👥"
                    : "🧍"}
                </div>
              )}
            </div>
          ))}

          {loading && (
            <div style={{ ...styles.messageRow, justifyContent: "flex-start" }}>
              <BotAvatar />
              <div style={styles.aiBubble}>
                <div style={styles.typingRow}>
                  <span style={{ ...styles.dot, animationDelay: "0s" }} />
                  <span style={{ ...styles.dot, animationDelay: "0.2s" }} />
                  <span style={{ ...styles.dot, animationDelay: "0.4s" }} />
                  <span style={{ color: "rgba(148,163,184,0.8)", fontSize: "12px", marginLeft: "4px" }}>Thinking...</span>
                </div>
              </div>
            </div>
          )}

          {error && <div style={styles.errorBox}>⚠️ {error}</div>}
          <div ref={bottomRef} />
        </div>

        <div style={styles.quickArea}>
          <div style={styles.quickScroll}>
            {quickPrompts.map((p, i) => (
              <button key={i} style={styles.quickBtn} onClick={() => sendMessage(p.text)} disabled={loading}>
                {p.icon} {p.text}
              </button>
            ))}
          </div>
        </div>

        <div style={styles.inputArea}>
          <div style={styles.inputCard}>
            <button
              style={{ ...styles.micBtn, ...(isListening ? styles.micBtnActive : {}) }}
              onClick={isListening ? stopListening : startListening}
              title={isListening ? "Stop listening" : "Click to speak"}
            >
              {isListening ? <span style={{ fontSize: "16px" }}>🔴</span> : <span style={{ fontSize: "20px" }}>🎤</span>}
            </button>
            <textarea
              style={styles.textarea}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={isListening ? "🎤 Listening... speak now!" : "Ask your AI travel guide anything..."}
              rows={1}
            />
            <button
              style={{ ...styles.sendBtn, opacity: loading || !input.trim() ? 0.5 : 1 }}
              onClick={() => sendMessage()}
              disabled={loading || !input.trim()}
            >
              {loading ? "⏳" : "➤"}
            </button>
          </div>
          <p style={styles.inputHint}>
            {isListening ? "🎤 Listening... speak your question" : "Enter to send • 🎤 for voice • Shift+Enter for new line"}
          </p>
        </div>

      </div>
    </div>
  );
}

const styles = {
  wrapper: { position: "relative", display: "flex", flexDirection: "column", height: "calc(100vh - 120px)", overflow: "hidden" },
  bgImage: { position: "absolute", inset: 0, backgroundSize: "cover", backgroundPosition: "center", transition: "background-image 2s ease", zIndex: 0 },
  bgOverlay: { position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(10,22,40,0.85) 0%, rgba(10,22,40,0.75) 50%, rgba(10,22,40,0.95) 100%)", zIndex: 1 },
  container: { position: "relative", zIndex: 2, display: "flex", flexDirection: "column", height: "100%" },
  reminderBanner: { background: "rgba(245,158,11,0.15)", backdropFilter: "blur(10px)", border: "1px solid rgba(245,158,11,0.3)", borderLeft: "3px solid #f59e0b", color: "#fbbf24", padding: "10px 16px", fontSize: "13px" },
  messageList: { flex: 1, overflowY: "auto", padding: "20px 16px", display: "flex", flexDirection: "column", gap: "16px" },
  messageRow: { display: "flex", gap: "12px", alignItems: "flex-end" },

  // ── Bot Avatar — BIGGER & BETTER BACKGROUND ──
  aiAvatar: {
    width: "80px",
    height: "80px",
    borderRadius: "50%",
    overflow: "hidden",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    border: "3px solid rgba(0,212,255,0.9)",
    boxShadow: `
      0 0 20px rgba(0,212,255,0.8),
      0 0 40px rgba(0,150,255,0.4),
      0 0 80px rgba(0,100,255,0.2),
      0 4px 20px rgba(0,0,0,0.6)
    `,
    background: "linear-gradient(135deg, #020b18 0%, #051428 50%, #0a1f3d 100%)",
  },
  botImg: {
    width: "100%",
    height: "100%",
    objectFit: "contain",
    borderRadius: "50%",
    background: "transparent",
  },

  userAvatar: { width: "38px", height: "38px", background: "rgba(96,165,250,0.2)", borderRadius: "10px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "18px", flexShrink: 0, border: "1px solid rgba(96,165,250,0.3)", backdropFilter: "blur(10px)" },
  aiBubble: { maxWidth: "75%", background: "rgba(15,32,64,0.85)", backdropFilter: "blur(20px)", border: "1px solid rgba(96,165,250,0.2)", borderRadius: "16px", borderBottomLeftRadius: "4px", padding: "14px 16px", fontSize: "14px", lineHeight: "1.6", color: "#e2e8f0", boxShadow: "0 8px 32px rgba(0,0,0,0.3)" },
  userBubble: { maxWidth: "68%", background: "linear-gradient(135deg, rgba(37,99,235,0.9), rgba(29,78,216,0.9))", backdropFilter: "blur(20px)", borderRadius: "16px", borderBottomRightRadius: "4px", padding: "12px 16px", fontSize: "14px", lineHeight: "1.6", color: "#fff", boxShadow: "0 8px 24px rgba(37,99,235,0.4)" },
  msgSection: { marginTop: "10px", marginBottom: "4px" },
  sectionTitle: { fontWeight: "700", fontSize: "14px", color: "#fbbf24" },
  bulletLine: { display: "flex", gap: "8px", paddingLeft: "4px", margin: "3px 0", color: "#cbd5e1" },
  bullet: { color: "#60a5fa", fontWeight: "700", flexShrink: 0 },
  boldLine: { fontWeight: "600", color: "#fff", margin: "4px 0" },
  normalLine: { margin: "2px 0", color: "#e2e8f0" },
  typingRow: { display: "flex", alignItems: "center", gap: "4px" },
  dot: { width: "7px", height: "7px", background: "#60a5fa", borderRadius: "50%", display: "inline-block", animation: "pulse 1s infinite" },
  errorBox: { background: "rgba(59,15,15,0.8)", backdropFilter: "blur(10px)", border: "1px solid rgba(127,29,29,0.5)", color: "#fca5a5", padding: "10px 14px", borderRadius: "10px", fontSize: "13px" },
  quickArea: { padding: "8px 16px", borderTop: "1px solid rgba(96,165,250,0.1)" },
  quickScroll: { display: "flex", gap: "8px", overflowX: "auto", paddingBottom: "4px", scrollbarWidth: "none" },
  quickBtn: { background: "rgba(15,32,64,0.7)", backdropFilter: "blur(10px)", border: "1px solid rgba(96,165,250,0.2)", color: "#94a3b8", padding: "6px 14px", borderRadius: "20px", cursor: "pointer", fontSize: "12px", whiteSpace: "nowrap", flexShrink: 0 },
  inputArea: { padding: "10px 16px 14px", borderTop: "1px solid rgba(96,165,250,0.1)", background: "rgba(8,15,31,0.8)", backdropFilter: "blur(20px)" },
  inputCard: { display: "flex", gap: "10px", alignItems: "flex-end", background: "rgba(15,32,64,0.8)", backdropFilter: "blur(20px)", border: "1px solid rgba(96,165,250,0.2)", borderRadius: "16px", padding: "8px 8px 8px 12px", boxShadow: "0 8px 32px rgba(0,0,0,0.3)" },
  micBtn: { width: "40px", height: "40px", background: "rgba(37,99,235,0.15)", border: "1px solid rgba(96,165,250,0.3)", borderRadius: "12px", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", flexShrink: 0, transition: "all 0.2s" },
  micBtnActive: { background: "rgba(239,68,68,0.2)", border: "1px solid rgba(239,68,68,0.5)" },
  textarea: { flex: 1, background: "none", border: "none", color: "#e2e8f0", fontSize: "14px", resize: "none", outline: "none", fontFamily: "inherit", lineHeight: "1.5", maxHeight: "100px", padding: "6px 0" },
  sendBtn: { width: "42px", height: "42px", background: "linear-gradient(135deg, #2563eb, #1d4ed8)", color: "#fff", border: "none", borderRadius: "12px", cursor: "pointer", fontWeight: "700", fontSize: "18px", flexShrink: 0, boxShadow: "0 4px 12px rgba(37,99,235,0.4)", display: "flex", alignItems: "center", justifyContent: "center" },
  inputHint: { fontSize: "11px", color: "rgba(148,163,184,0.6)", marginTop: "6px", textAlign: "center" },
};