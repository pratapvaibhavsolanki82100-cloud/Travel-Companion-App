import React, { useState, useEffect } from "react";

const categories = [
  { value: "food",      icon: "🍜", label: "Food",      color: "#f59e0b" },
  { value: "transport", icon: "🚌", label: "Transport",  color: "#3b82f6" },
  { value: "hotel",     icon: "🏨", label: "Hotel",      color: "#8b5cf6" },
  { value: "activity",  icon: "🎡", label: "Activity",   color: "#10b981" },
  { value: "shopping",  icon: "🛍️", label: "Shopping",   color: "#ec4899" },
  { value: "other",     icon: "📦", label: "Other",      color: "#6b7280" },
];

const travelBgs = [
  "https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=1200&q=80",
  "https://images.unsplash.com/photo-1587474260584-136574528ed5?w=1200&q=80",
  "https://images.unsplash.com/photo-1477587458883-47145ed94245?w=1200&q=80",
  "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1200&q=80",
  "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=1200&q=80",
];

export default function BudgetTracker() {
  const [totalBudget, setTotalBudget]   = useState("");
  const [budgetSet, setBudgetSet]       = useState(false);
  const [amount, setAmount]             = useState("");
  const [category, setCategory]         = useState("food");
  const [description, setDescription]   = useState("");
  const [expenses, setExpenses]         = useState([]);
  const [notification, setNotification] = useState(null);
  const [bgIndex, setBgIndex]           = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setBgIndex((prev) => (prev + 1) % travelBgs.length);
    }, 10000);
    return () => clearInterval(interval);
  }, []);

  const budget      = parseFloat(totalBudget) || 0;
  const totalSpent  = expenses.reduce((s, e) => s + e.amount, 0);
  const remaining   = budget - totalSpent;
  const percentUsed = budget > 0 ? Math.min((totalSpent / budget) * 100, 100) : 0;

  const byCategory = expenses.reduce((acc, e) => {
    acc[e.category] = (acc[e.category] || 0) + e.amount;
    return acc;
  }, {});

  const barColor =
    percentUsed >= 100 ? "#ef4444" :
    percentUsed >= 80  ? "#f59e0b" :
    percentUsed >= 60  ? "#3b82f6" : "#10b981";

  const getCat = (val) => categories.find(c => c.value === val);

  const showNotif = (type, message) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 4000);
  };

  const handleSetBudget = () => {
    if (!totalBudget || isNaN(totalBudget) || parseFloat(totalBudget) <= 0) {
      showNotif("error", "❌ Please enter a valid budget amount!");
      return;
    }
    setBudgetSet(true);
    showNotif("success", `✅ Budget of ₹${parseFloat(totalBudget).toLocaleString()} set!`);
  };

  const handleAddExpense = () => {
    const amt = parseFloat(amount);
    if (!amount || isNaN(amt) || amt <= 0) {
      showNotif("error", "❌ Please enter a valid amount!");
      return;
    }
    if (amt > remaining) {
      showNotif("warning", `⚠️ Exceeds remaining budget (₹${remaining.toFixed(0)})! Over by ₹${(amt - remaining).toFixed(0)}.`);
    }
    const newExpense = {
      id: Date.now(),
      amount: amt,
      category,
      description: description || getCat(category)?.label,
      time: new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }),
    };
    const newExpenses  = [...expenses, newExpense];
    setExpenses(newExpenses);
    const newSpent     = newExpenses.reduce((s, e) => s + e.amount, 0);
    const newRemaining = budget - newSpent;
    const newPercent   = (newSpent / budget) * 100;
    setAmount("");
    setDescription("");
    if (newRemaining < 0) {
      showNotif("danger", `🚨 OVER BUDGET! Exceeded by ₹${Math.abs(newRemaining).toFixed(0)}!`);
    } else if (newPercent >= 80) {
      showNotif("warning", `⚠️ ${newPercent.toFixed(0)}% used! Only ₹${newRemaining.toFixed(0)} left!`);
    } else if (newPercent >= 60) {
      showNotif("info", `💡 ${newPercent.toFixed(0)}% used. ₹${newRemaining.toFixed(0)} remaining.`);
    } else {
      showNotif("success", `✅ ₹${amt} added. ₹${newRemaining.toFixed(0)} remaining.`);
    }
  };

  const handleReset = () => {
    setBudgetSet(false);
    setTotalBudget("");
    setExpenses([]);
    setAmount("");
    setDescription("");
    setNotification(null);
  };

  const notifColors = {
    success: { bg: "rgba(16,185,129,0.15)",  border: "#10b981", color: "#4ade80" },
    error:   { bg: "rgba(239,68,68,0.15)",   border: "#ef4444", color: "#f87171" },
    warning: { bg: "rgba(245,158,11,0.15)",  border: "#f59e0b", color: "#fbbf24" },
    danger:  { bg: "rgba(239,68,68,0.25)",   border: "#ef4444", color: "#f87171" },
    info:    { bg: "rgba(59,130,246,0.15)",  border: "#3b82f6", color: "#93c5fd" },
  };

  return (
    <div style={styles.wrapper}>

      {/* Background */}
      <div style={{ ...styles.bgImage, backgroundImage: `url(${travelBgs[bgIndex]})` }} />
      <div style={styles.bgOverlay} />

      {/* Scrollable Content */}
      <div style={styles.scrollArea}>
        <div style={styles.card}>

          {/* Header */}
          <div style={styles.cardHeader}>
            <div style={styles.headerIcon}>💰</div>
            <div>
              <h2 style={styles.heading}>Budget Tracker</h2>
              <p style={styles.subtext}>
                {budgetSet
                  ? `Total: ₹${budget.toLocaleString()} • Spent: ₹${totalSpent.toFixed(0)} • Left: ₹${remaining.toFixed(0)}`
                  : "Set your budget and track every expense"}
              </p>
            </div>
          </div>

          {/* Notification */}
          {notification && (
            <div style={{
              ...styles.notif,
              background: notifColors[notification.type].bg,
              border: `1px solid ${notifColors[notification.type].border}`,
              color: notifColors[notification.type].color,
            }}>
              {notification.message}
            </div>
          )}

          {/* SET BUDGET */}
          {!budgetSet ? (
            <div style={styles.setBudgetArea}>
              <p style={styles.setBudgetText}>
                How much is your <strong style={{ color: "#fff" }}>total trip budget?</strong>
              </p>
              <div style={styles.bigInputWrap}>
                <span style={styles.bigCurrency}>₹</span>
                <input
                  style={styles.bigInput}
                  type="number"
                  placeholder="Enter any amount e.g. 15000"
                  value={totalBudget}
                  onChange={(e) => setTotalBudget(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSetBudget()}
                />
              </div>
              <div style={styles.quickAmounts}>
                <p style={styles.quickLabel}>Quick select:</p>
                <div style={styles.quickRow}>
                  {["500","1000","2000","3000","5000","10000","20000","50000"].map(amt => (
                    <button
                      key={amt}
                      style={{
                        ...styles.quickBtn,
                        ...(totalBudget === amt ? styles.quickBtnActive : {}),
                      }}
                      onClick={() => setTotalBudget(amt)}
                    >
                      ₹{parseInt(amt).toLocaleString()}
                    </button>
                  ))}
                </div>
              </div>
              <button style={styles.primaryBtn} onClick={handleSetBudget}>
                ✅ Set My Budget
              </button>
            </div>

          ) : (
            <>
              {/* OVERVIEW */}
              <div style={styles.overviewCard}>
                <div style={styles.overviewGrid}>
                  <div style={styles.overviewItem}>
                    <span style={styles.overviewLabel}>💼 Total</span>
                    <span style={styles.overviewValue}>₹{budget.toLocaleString()}</span>
                  </div>
                  <div style={styles.overviewItem}>
                    <span style={styles.overviewLabel}>💸 Spent</span>
                    <span style={{ ...styles.overviewValue, color: "#f87171" }}>
                      ₹{totalSpent.toLocaleString()}
                    </span>
                  </div>
                  <div style={styles.overviewItem}>
                    <span style={styles.overviewLabel}>
                      {remaining < 0 ? "🚨 Over" : "✅ Left"}
                    </span>
                    <span style={{ ...styles.overviewValue, color: remaining < 0 ? "#ef4444" : "#4ade80" }}>
                      {remaining < 0 ? "-" : ""}₹{Math.abs(remaining).toLocaleString()}
                    </span>
                  </div>
                </div>

                {/* Progress Bar */}
                <div style={styles.progressLabel}>
                  <span style={{ fontSize: "12px", color: "rgba(148,163,184,0.8)" }}>
                    {percentUsed.toFixed(1)}% used
                  </span>
                  <span style={{ fontSize: "12px", color: barColor, fontWeight: "700" }}>
                    {remaining < 0 ? "⚠️ EXCEEDED" : `₹${remaining.toFixed(0)} left`}
                  </span>
                </div>
                <div style={styles.progressBg}>
                  <div style={{ ...styles.progressFill, width: `${percentUsed}%`, background: barColor }} />
                </div>

                {/* Category Breakdown */}
                {Object.keys(byCategory).length > 0 && (
                  <div style={styles.breakdown}>
                    <p style={styles.breakdownTitle}>📊 Spending Breakdown</p>
                    {Object.entries(byCategory).map(([cat, amt]) => {
                      const catInfo = getCat(cat);
                      const pct = budget > 0 ? ((amt / budget) * 100).toFixed(1) : 0;
                      return (
                        <div key={cat} style={styles.breakdownRow}>
                          <div style={styles.breakdownLeft}>
                            <span style={{ ...styles.catDot, background: catInfo?.color || "#6b7280" }} />
                            <span>{catInfo?.icon} {catInfo?.label || cat}</span>
                          </div>
                          <div style={styles.breakdownRight}>
                            <div style={styles.miniBar}>
                              <div style={{ ...styles.miniBarFill, width: `${pct}%`, background: catInfo?.color || "#6b7280" }} />
                            </div>
                            <span style={styles.breakdownAmt}>₹{amt.toLocaleString()}</span>
                            <span style={styles.breakdownPct}>{pct}%</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* ADD EXPENSE */}
              <div style={styles.section}>
                <h3 style={styles.sectionTitle}>➕ Add New Expense</h3>
                <div style={styles.catGrid}>
                  {categories.map(cat => (
                    <button
                      key={cat.value}
                      style={{
                        ...styles.catBtn,
                        ...(category === cat.value ? {
                          background: `${cat.color}22`,
                          border: `1px solid ${cat.color}88`,
                          color: cat.color,
                        } : {}),
                      }}
                      onClick={() => setCategory(cat.value)}
                    >
                      <span style={{ fontSize: "18px" }}>{cat.icon}</span>
                      <span>{cat.label}</span>
                    </button>
                  ))}
                </div>
                <div style={styles.inputRow}>
                  <div style={styles.amountWrap}>
                    <label style={styles.label}>Amount (₹) *</label>
                    <div style={styles.amountInputWrap}>
                      <span style={styles.amountSymbol}>₹</span>
                      <input
                        style={styles.amountInput}
                        type="number"
                        placeholder="0"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && handleAddExpense()}
                      />
                    </div>
                    {amount && parseFloat(amount) > remaining && remaining > 0 && (
                      <p style={styles.exceedWarning}>⚠️ Exceeds ₹{remaining.toFixed(0)} remaining!</p>
                    )}
                  </div>
                  <div style={styles.descWrap}>
                    <label style={styles.label}>Description (optional)</label>
                    <input
                      style={styles.descInput}
                      placeholder="e.g., Auto to Ghats..."
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                    />
                  </div>
                </div>
                <button style={styles.primaryBtn} onClick={handleAddExpense}>
                  ➕ Add Expense
                </button>
              </div>

              {/* EXPENSE HISTORY */}
              {expenses.length > 0 && (
                <div style={styles.section}>
                  <h3 style={styles.sectionTitle}>🧾 Expense History ({expenses.length})</h3>
                  <div style={styles.expenseList}>
                    {[...expenses].reverse().map((exp) => {
                      const catInfo = getCat(exp.category);
                      return (
                        <div key={exp.id} style={styles.expenseRow}>
                          <div style={{
                            ...styles.expIcon,
                            background: `${catInfo?.color || "#6b7280"}22`,
                            border: `1px solid ${catInfo?.color || "#6b7280"}44`,
                          }}>
                            {catInfo?.icon}
                          </div>
                          <div style={styles.expInfo}>
                            <span style={styles.expDesc}>{exp.description}</span>
                            <span style={styles.expTime}>{catInfo?.label} • {exp.time}</span>
                          </div>
                          <span style={styles.expAmt}>-₹{exp.amount.toLocaleString()}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <button style={styles.resetBtn} onClick={handleReset}>
                🔄 Reset & Start Over
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

const styles = {
  wrapper: {
    position: "relative",
    height: "calc(100vh - 120px)",
    overflow: "hidden",
  },
  bgImage: {
    position: "absolute", inset: 0,
    backgroundSize: "cover",
    backgroundPosition: "center",
    transition: "background-image 2s ease",
    zIndex: 0,
  },
  bgOverlay: {
    position: "absolute", inset: 0,
    background: "linear-gradient(180deg, rgba(10,22,40,0.88) 0%, rgba(10,22,40,0.80) 50%, rgba(10,22,40,0.96) 100%)",
    zIndex: 1,
  },
  scrollArea: {
    position: "relative", zIndex: 2,
    height: "100%",
    overflowY: "auto",
    padding: "20px",
  },
  card: {
    maxWidth: "620px",
    margin: "0 auto 40px auto",
    background: "rgba(15,32,64,0.85)",
    backdropFilter: "blur(20px)",
    WebkitBackdropFilter: "blur(20px)",
    borderRadius: "20px",
    padding: "28px",
    border: "1px solid rgba(96,165,250,0.2)",
    boxShadow: "0 8px 32px rgba(0,0,0,0.4)",
  },
  cardHeader: {
    display: "flex", gap: "14px",
    alignItems: "center", marginBottom: "20px",
  },
  headerIcon: {
    width: "52px", height: "52px",
    background: "linear-gradient(135deg, #f59e0b, #d97706)",
    borderRadius: "14px",
    display: "flex", alignItems: "center", justifyContent: "center",
    fontSize: "24px", flexShrink: 0,
  },
  heading: {
    fontSize: "20px", fontWeight: "700",
    color: "#fff", margin: 0,
    fontFamily: "'Playfair Display', serif",
  },
  subtext: { fontSize: "12px", color: "rgba(148,163,184,0.8)", margin: 0, marginTop: "2px" },
  notif: { padding: "12px 16px", borderRadius: "10px", fontSize: "13px", marginBottom: "16px", fontWeight: "500", lineHeight: "1.5" },

  // Set Budget
  setBudgetArea: { textAlign: "center" },
  setBudgetText: { color: "rgba(148,163,184,0.9)", marginBottom: "20px", fontSize: "15px" },
  bigInputWrap: { position: "relative", marginBottom: "20px" },
  bigCurrency: { position: "absolute", left: "16px", top: "50%", transform: "translateY(-50%)", color: "#fbbf24", fontSize: "22px", fontWeight: "700" },
  bigInput: { width: "100%", background: "rgba(10,22,40,0.7)", backdropFilter: "blur(10px)", border: "2px solid rgba(96,165,250,0.2)", borderRadius: "14px", padding: "16px 16px 16px 48px", color: "#fff", fontSize: "22px", fontWeight: "600", outline: "none" },
  quickAmounts: { marginBottom: "20px" },
  quickLabel: { fontSize: "12px", color: "rgba(148,163,184,0.6)", marginBottom: "10px", textTransform: "uppercase", letterSpacing: "0.05em" },
  quickRow: { display: "flex", gap: "8px", flexWrap: "wrap", justifyContent: "center" },
  quickBtn: { background: "rgba(96,165,250,0.08)", border: "1px solid rgba(96,165,250,0.15)", color: "rgba(148,163,184,0.9)", padding: "7px 14px", borderRadius: "20px", cursor: "pointer", fontSize: "13px", fontWeight: "500", transition: "all 0.2s" },
  quickBtnActive: { background: "rgba(37,99,235,0.2)", border: "1px solid rgba(96,165,250,0.5)", color: "#60a5fa" },

  // Overview
  overviewCard: { background: "rgba(10,22,40,0.6)", backdropFilter: "blur(10px)", borderRadius: "14px", padding: "20px", marginBottom: "20px", border: "1px solid rgba(96,165,250,0.15)" },
  overviewGrid: { display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "16px", marginBottom: "16px" },
  overviewItem: { display: "flex", flexDirection: "column", gap: "6px" },
  overviewLabel: { fontSize: "11px", color: "rgba(148,163,184,0.6)", textTransform: "uppercase", letterSpacing: "0.05em" },
  overviewValue: { fontSize: "20px", fontWeight: "700", color: "#fff" },
  progressLabel: { display: "flex", justifyContent: "space-between", marginBottom: "6px" },
  progressBg: { background: "rgba(255,255,255,0.07)", borderRadius: "8px", height: "10px", overflow: "hidden", marginBottom: "16px" },
  progressFill: { height: "100%", borderRadius: "8px", transition: "width 0.5s ease" },
  breakdown: { borderTop: "1px solid rgba(255,255,255,0.06)", paddingTop: "14px" },
  breakdownTitle: { fontSize: "12px", color: "rgba(148,163,184,0.6)", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "12px" },
  breakdownRow: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px", fontSize: "13px" },
  breakdownLeft: { display: "flex", alignItems: "center", gap: "8px", color: "rgba(148,163,184,0.9)", minWidth: "110px" },
  catDot: { width: "8px", height: "8px", borderRadius: "50%", flexShrink: 0 },
  breakdownRight: { display: "flex", alignItems: "center", gap: "10px", flex: 1 },
  miniBar: { flex: 1, background: "rgba(255,255,255,0.06)", borderRadius: "4px", height: "6px", overflow: "hidden" },
  miniBarFill: { height: "100%", borderRadius: "4px", transition: "width 0.4s" },
  breakdownAmt: { color: "#f87171", fontWeight: "600", minWidth: "70px", textAlign: "right" },
  breakdownPct: { color: "rgba(148,163,184,0.6)", fontSize: "11px", minWidth: "36px", textAlign: "right" },

  // Add Expense
  section: { marginBottom: "20px" },
  sectionTitle: { fontSize: "15px", fontWeight: "600", color: "#fff", marginBottom: "14px" },
  catGrid: { display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "8px", marginBottom: "16px" },
  catBtn: { display: "flex", flexDirection: "column", alignItems: "center", gap: "4px", background: "rgba(10,22,40,0.5)", backdropFilter: "blur(10px)", border: "1px solid rgba(96,165,250,0.15)", color: "rgba(148,163,184,0.9)", padding: "10px 8px", borderRadius: "12px", cursor: "pointer", fontSize: "12px", fontWeight: "500", transition: "all 0.2s" },
  inputRow: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px", marginBottom: "14px" },
  amountWrap: { display: "flex", flexDirection: "column", gap: "6px" },
  amountInputWrap: { position: "relative", display: "flex", alignItems: "center" },
  amountSymbol: { position: "absolute", left: "12px", color: "#fbbf24", fontWeight: "700", fontSize: "16px" },
  amountInput: { width: "100%", background: "rgba(10,22,40,0.7)", backdropFilter: "blur(10px)", border: "1px solid rgba(96,165,250,0.2)", borderRadius: "10px", padding: "10px 12px 10px 30px", color: "#fff", fontSize: "16px", fontWeight: "600", outline: "none" },
  exceedWarning: { fontSize: "11px", color: "#f59e0b", marginTop: "4px" },
  descWrap: { display: "flex", flexDirection: "column", gap: "6px" },
  descInput: { width: "100%", background: "rgba(10,22,40,0.7)", backdropFilter: "blur(10px)", border: "1px solid rgba(96,165,250,0.2)", borderRadius: "10px", padding: "10px 12px", color: "#e2e8f0", fontSize: "14px", outline: "none" },
  label: { fontSize: "11px", color: "rgba(148,163,184,0.6)", textTransform: "uppercase", letterSpacing: "0.04em" },

  // Expense History
  expenseList: { display: "flex", flexDirection: "column", gap: "8px" },
  expenseRow: { display: "flex", alignItems: "center", gap: "12px", background: "rgba(10,22,40,0.6)", backdropFilter: "blur(10px)", border: "1px solid rgba(96,165,250,0.15)", borderRadius: "10px", padding: "10px 14px" },
  expIcon: { width: "36px", height: "36px", borderRadius: "10px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "18px", flexShrink: 0 },
  expInfo: { flex: 1, display: "flex", flexDirection: "column", gap: "2px" },
  expDesc: { fontSize: "13px", color: "#fff", fontWeight: "500" },
  expTime: { fontSize: "11px", color: "rgba(148,163,184,0.6)" },
  expAmt: { fontSize: "15px", fontWeight: "700", color: "#f87171" },

  primaryBtn: { width: "100%", background: "linear-gradient(135deg, #2563eb, #1d4ed8)", color: "#fff", border: "none", borderRadius: "12px", padding: "14px", cursor: "pointer", fontSize: "15px", fontWeight: "600", boxShadow: "0 4px 16px rgba(37,99,235,0.3)", marginTop: "4px" },
  resetBtn: { width: "100%", background: "none", border: "1px solid rgba(239,68,68,0.2)", color: "#f87171", borderRadius: "10px", padding: "10px", cursor: "pointer", fontSize: "13px", marginTop: "8px" },
};