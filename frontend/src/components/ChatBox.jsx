import React, { useState, useRef, useEffect } from "react";
import axios from "axios";

export default function ChatBox({ userProfile, conversationHistory, onNewMessage }) {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content: "👋 Hello! I'm your Travel Companion AI. Set up your profile and tell me where you are — I'll guide you in real time!",
    },
  ]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [isListening, setIsListening] = useState(false);
  const bottomRef = useRef(null);
  const recognitionRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  // Initialize Speech Recognition
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return;

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = "en-US";

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setInput((prev) => (prev ? prev + " " + transcript : transcript));
      setIsListening(false);
    };

    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);

    recognitionRef.current = recognition;
  }, []);

  const toggleVoice = () => {
    const recognition = recognitionRef.current;
    if (!recognition) {
      setError("⚠️ Voice input is not supported in this browser. Try Chrome.");
      return;
    }
    if (isListening) {
      recognition.stop();
      setIsListening(false);
    } else {
      setError("");
      recognition.start();
      setIsListening(true);
    }
  };

  const sendMessage = async () => {
    const trimmed = input.trim();
    if (!trimmed || loading) return;

    if (!userProfile.currentLocation || !userProfile.destination) {
      setError("⚠️ Please set your current location and destination in the Profile tab first!");
      return;
    }

    setError("");
    setMessages((prev) => [...prev, { role: "user", content: trimmed }]);
    setInput("");
    setLoading(true);

    try {
      const response = await axios.post("/api/chat", {
        message: trimmed,
        userProfile,
        conversationHistory,
      });

      const aiMsg = { role: "assistant", content: response.data.reply };
      setMessages((prev) => [...prev, aiMsg]);
      onNewMessage(trimmed, response.data.reply, response.data.weather);
    } catch (err) {
      const errMsg =
        err.response?.data?.error ||
        "Failed to reach the AI. Is the backend running?";
      setError(errMsg);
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

  const quickPrompts = [
    "What should I do right now?",
    "Find me cheap food nearby",
    "Is it safe to walk around?",
    "Best thing to see in 2 hours",
  ];

  const formatAIMessage = (text) =>
    text.split("\n").map((line, i) => {
      if (
        line.startsWith("🔥") ||
        line.startsWith("📍") ||
        line.startsWith("🍜") ||
        line.startsWith("⚠️")
      ) {
        return (
          <div key={i} style={{ fontWeight: "700", fontSize: "15px", marginTop: i > 0 ? "12px" : 0, color: "#fbbf24" }}>
            {line}
          </div>
        );
      }
      if (line.startsWith("•")) {
        return (
          <div key={i} style={{ paddingLeft: "12px", margin: "4px 0", color: "#d1d5db" }}>
            {line}
          </div>
        );
      }
      if (line.trim() === "") return <br key={i} />;
      return <div key={i} style={{ margin: "2px 0" }}>{line}</div>;
    });

  const voiceSupported = !!(window.SpeechRecognition || window.webkitSpeechRecognition);

  return (
    <div style={styles.container}>
      <div style={styles.messageList}>
        {messages.map((msg, i) => (
          <div
            key={i}
            style={{ ...styles.messageRow, justifyContent: msg.role === "user" ? "flex-end" : "flex-start" }}
          >
            {msg.role === "assistant" && <span style={styles.avatar}>🤖</span>}
            <div style={{ ...styles.bubble, ...(msg.role === "user" ? styles.userBubble : styles.aiBubble) }}>
              {msg.role === "assistant" ? formatAIMessage(msg.content) : msg.content}
            </div>
            {msg.role === "user" && <span style={styles.avatar}>👤</span>}
          </div>
        ))}

        {loading && (
          <div style={{ ...styles.messageRow, justifyContent: "flex-start" }}>
            <span style={styles.avatar}>🤖</span>
            <div style={styles.aiBubble}>
              <span style={styles.typing}>Thinking...</span>
            </div>
          </div>
        )}

        {error && <div style={styles.error}>{error}</div>}
        <div ref={bottomRef} />
      </div>

      <div style={styles.quickPrompts}>
        {quickPrompts.map((prompt, i) => (
          <button key={i} style={styles.quickBtn} onClick={() => setInput(prompt)}>
            {prompt}
          </button>
        ))}
      </div>

      <div style={styles.inputArea}>
        <textarea
          style={styles.textarea}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={isListening ? "🎙️ Listening..." : "Ask anything... 'What should I do now?'"}
          rows={2}
        />

        {/* Mic Button */}
        {voiceSupported && (
          <button
            style={{
              ...styles.micBtn,
              background: isListening ? "#dc2626" : "#1e2030",
              border: isListening ? "1px solid #dc2626" : "1px solid #2d3159",
              boxShadow: isListening ? "0 0 10px rgba(220,38,38,0.5)" : "none",
            }}
            onClick={toggleVoice}
            title={isListening ? "Stop listening" : "Speak your message"}
          >
            {isListening ? "⏹" : "🎤"}
          </button>
        )}

        <button
          style={{ ...styles.sendBtn, opacity: loading || !input.trim() ? 0.5 : 1 }}
          onClick={sendMessage}
          disabled={loading || !input.trim()}
        >
          {loading ? "..." : "Send ➤"}
        </button>
      </div>
    </div>
  );
}

const styles = {
  container: { display: "flex", flexDirection: "column", height: "calc(100vh - 160px)", background: "#0f1117" },
  messageList: { flex: 1, overflowY: "auto", padding: "16px", display: "flex", flexDirection: "column", gap: "12px" },
  messageRow: { display: "flex", gap: "8px", alignItems: "flex-end" },
  avatar: { fontSize: "24px", flexShrink: 0 },
  bubble: { maxWidth: "75%", padding: "12px 16px", borderRadius: "16px", lineHeight: "1.6", fontSize: "14px" },
  userBubble: { background: "#1d4ed8", color: "#fff", borderBottomRightRadius: "4px" },
  aiBubble: { background: "#1e2030", color: "#e2e8f0", borderBottomLeftRadius: "4px", border: "1px solid #2d3159" },
  typing: { color: "#6b7280", fontStyle: "italic" },
  error: { background: "#3b1515", border: "1px solid #7f1d1d", color: "#fca5a5", padding: "10px 14px", borderRadius: "8px", fontSize: "13px" },
  quickPrompts: { padding: "8px 16px", display: "flex", gap: "8px", flexWrap: "wrap", borderTop: "1px solid #1f2335" },
  quickBtn: { background: "#1a1d2e", border: "1px solid #2d3159", color: "#9ca3af", padding: "6px 12px", borderRadius: "20px", cursor: "pointer", fontSize: "12px", whiteSpace: "nowrap" },
  inputArea: { padding: "12px 16px", display: "flex", gap: "12px", alignItems: "flex-end", borderTop: "1px solid #1f2335", background: "#13151f" },
  textarea: { flex: 1, background: "#1e2030", border: "1px solid #2d3159", borderRadius: "12px", padding: "10px 14px", color: "#e2e8f0", fontSize: "14px", resize: "none", outline: "none", fontFamily: "inherit", lineHeight: "1.5" },
  micBtn: { color: "#fff", border: "none", borderRadius: "10px", padding: "10px 14px", cursor: "pointer", fontSize: "18px", transition: "all 0.2s", flexShrink: 0 },
  sendBtn: { background: "#2563eb", color: "#fff", border: "none", borderRadius: "10px", padding: "10px 20px", cursor: "pointer", fontWeight: "600", fontSize: "14px", whiteSpace: "nowrap" },
};
