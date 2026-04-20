import React, { useState, useEffect } from "react";
import axios from "axios";

export default function BudgetTracker() {
  const [budget, setBudget] = useState("");
  const [budgetSet, setBudgetSet] = useState(false);
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("food");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState(null);
  const [alert, setAlert] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => { fetchStatus(); }, []);

  const fetchStatus = async () => {
    try {
      const res = await axios.get("/api/budget/status");
      if (res.data.totalBudget > 0) { setStatus(res.data); setBudgetSet(true); }
    } catch (e) {}
  };

  const handleSetBudget = async () => {
    if (!budget || isNaN(budget)) return;
    try {
      await axios.post("/api/budget/set", { budget: parseFloat(budget) });
      setBudgetSet(true);
      setMessage("✅ Budget set!");
      fetchStatus();
    } catch (e) { setMessage("❌ Could not set budget. Is backend running?"); }
  };

  const handleAddExpense = async () => {
    if (!amount || isNaN(amount)) return;
    try {
      const res = await axios.post("/api/budget/add", { amount: parseFloat(amount), category, description });
      setAlert(res.data.alert || "");
      setAmount(""); setDescription("");
      setMessage(`✅ ₹${amount} added to ${category}`);
      fetchStatus();
    } catch (e) { setMessage("❌ Could not add expense."); }
  };

  const percentUsed = status ? parseFloat(status.percentUsed) : 0;
  const barColor = percentUsed > 80 ? "#ef4444" : percentUsed > 60 ? "#f59e0b" : "#22c55e";
  const categoryEmoji = { food: "🍜", transport: "🚌", hotel: "🏨", activity: "🎡", shopping: "🛍️", other: "📦" };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h2 style={styles.heading}>💰 Budget Tracker</h2>
        <p style={styles.subtext}>Track spending and get alerts before you overspend</p>

        {!budgetSet ? (
          <div style={styles.section}>
            <label style={styles.label}>Set Your Total Trip Budget (₹)</label>
            <div style={{ display: "flex", gap: "10px" }}>
              <input style={styles.input} type="number" placeholder="e.g., 5000" value={budget} onChange={(e) => setBudget(e.target.value)} />
              <button style={styles.primaryBtn} onClick={handleSetBudget}>Set</button>
            </div>
          </div>
        ) : (
          <>
            {status && (
              <div style={styles.overviewCard}>
                <div style={styles.overviewGrid}>
                  <div style={styles.overviewItem}><span style={styles.overviewLabel}>Total</span><span style={styles.overviewValue}>₹{status.totalBudget.toFixed(0)}</span></div>
                  <div style={styles.overviewItem}><span style={styles.overviewLabel}>Spent</span><span style={{ ...styles.overviewValue, color: "#f87171" }}>₹{status.totalSpent.toFixed(0)}</span></div>
                  <div style={styles.overviewItem}><span style={styles.overviewLabel}>Remaining</span><span style={{ ...styles.overviewValue, color: "#4ade80" }}>₹{status.remaining.toFixed(0)}</span></div>
                </div>
                <div style={styles.progressBg}>
                  <div style={{ ...styles.progressFill, width: `${Math.min(percentUsed, 100)}%`, background: barColor }} />
                </div>
                <p style={{ textAlign: "center", fontSize: "12px", color: "#6b7280", marginTop: "4px" }}>{percentUsed}% used</p>
                {status.byCategory && Object.keys(status.byCategory).length > 0 && (
                  <div style={styles.categories}>
                    {Object.entries(status.byCategory).map(([cat, amt]) => (
                      <div key={cat} style={styles.categoryRow}>
                        <span>{categoryEmoji[cat] || "📦"} {cat}</span>
                        <span style={{ color: "#f87171" }}>₹{amt.toFixed(0)}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {alert && <div style={styles.alertBox}>{alert}</div>}

            <div style={styles.section}>
              <h3 style={styles.sectionTitle}>➕ Add Expense</h3>
              <label style={styles.label}>Amount (₹)</label>
              <input style={styles.input} type="number" placeholder="0" value={amount} onChange={(e) => setAmount(e.target.value)} />
              <label style={styles.label}>Category</label>
              <select style={styles.select} value={category} onChange={(e) => setCategory(e.target.value)}>
                <option value="food">🍜 Food</option>
                <option value="transport">🚌 Transport</option>
                <option value="hotel">🏨 Hotel</option>
                <option value="activity">🎡 Activity</option>
                <option value="shopping">🛍️ Shopping</option>
                <option value="other">📦 Other</option>
              </select>
              <label style={styles.label}>Description (optional)</label>
              <input style={styles.input} placeholder="e.g., Auto to Ghats" value={description} onChange={(e) => setDescription(e.target.value)} />
              <button style={styles.primaryBtn} onClick={handleAddExpense}>Add Expense</button>
            </div>

            <button style={styles.ghostBtn} onClick={() => { setBudgetSet(false); setStatus(null); setBudget(""); }}>🔄 Reset Budget</button>
          </>
        )}

        {message && <p style={styles.msg}>{message}</p>}
      </div>
    </div>
  );
}

const styles = {
  container: { flex: 1, overflowY: "auto", padding: "20px", background: "#0f1117" },
  card: { maxWidth: "500px", margin: "0 auto", background: "#1a1d2e", borderRadius: "16px", padding: "24px", border: "1px solid #2d3159" },
  heading: { fontSize: "20px", fontWeight: "700", color: "#fff", marginBottom: "4px" },
  subtext: { fontSize: "13px", color: "#6b7280", marginBottom: "20px" },
  section: { marginBottom: "20px" },
  sectionTitle: { fontSize: "14px", fontWeight: "600", color: "#60a5fa", marginBottom: "12px" },
  label: { display: "block", fontSize: "13px", color: "#9ca3af", marginBottom: "6px", marginTop: "10px" },
  input: { width: "100%", background: "#0f1117", border: "1px solid #2d3159", borderRadius: "8px", padding: "10px 12px", color: "#e2e8f0", fontSize: "14px", outline: "none" },
  select: { width: "100%", background: "#0f1117", border: "1px solid #2d3159", borderRadius: "8px", padding: "10px 12px", color: "#e2e8f0", fontSize: "14px", outline: "none" },
  primaryBtn: { marginTop: "12px", width: "100%", background: "#2563eb", color: "#fff", border: "none", borderRadius: "8px", padding: "12px", cursor: "pointer", fontSize: "14px", fontWeight: "600" },
  ghostBtn: { width: "100%", background: "none", border: "1px solid #2d3159", color: "#6b7280", borderRadius: "8px", padding: "10px", cursor: "pointer", fontSize: "13px", marginTop: "8px" },
  overviewCard: { background: "#0f1117", borderRadius: "12px", padding: "16px", marginBottom: "16px", border: "1px solid #2d3159" },
  overviewGrid: { display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "12px", marginBottom: "12px" },
  overviewItem: { display: "flex", flexDirection: "column", gap: "4px" },
  overviewLabel: { fontSize: "11px", color: "#6b7280" },
  overviewValue: { fontSize: "18px", fontWeight: "700", color: "#fff" },
  progressBg: { background: "#1f2335", borderRadius: "8px", height: "10px", overflow: "hidden" },
  progressFill: { height: "100%", borderRadius: "8px", transition: "width 0.4s ease" },
  categories: { marginTop: "12px", display: "flex", flexDirection: "column", gap: "6px" },
  categoryRow: { display: "flex", justifyContent: "space-between", fontSize: "13px", color: "#9ca3af", padding: "4px 0", borderBottom: "1px solid #1f2335" },
  alertBox: { background: "#3b1515", border: "1px solid #7f1d1d", color: "#fca5a5", padding: "10px 14px", borderRadius: "8px", fontSize: "13px", marginBottom: "16px" },
  msg: { textAlign: "center", fontSize: "13px", color: "#4ade80", marginTop: "10px" },
};