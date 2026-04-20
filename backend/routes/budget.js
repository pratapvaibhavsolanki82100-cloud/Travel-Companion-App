const express = require("express");
const router = express.Router();

let expenses = [];
let totalBudget = 0;

router.post("/set", (req, res) => {
  const { budget } = req.body;
  if (!budget || isNaN(budget)) {
    return res.status(400).json({ error: "Valid budget amount required" });
  }
  totalBudget = parseFloat(budget);
  expenses = [];
  res.json({ message: "Budget set successfully", totalBudget });
});

router.post("/add", (req, res) => {
  const { amount, category, description } = req.body;

  if (!amount || isNaN(amount)) {
    return res.status(400).json({ error: "Valid amount required" });
  }

  const expense = {
    id: Date.now(),
    amount: parseFloat(amount),
    category: category || "general",
    description: description || "Expense",
    timestamp: new Date().toISOString(),
  };

  expenses.push(expense);

  const totalSpent = expenses.reduce((sum, e) => sum + e.amount, 0);
  const remaining = totalBudget - totalSpent;
  const percentUsed =
    totalBudget > 0 ? ((totalSpent / totalBudget) * 100).toFixed(1) : 0;

  let alert = null;
  if (remaining < 0) {
    alert = "⚠️ You have exceeded your budget!";
  } else if (percentUsed > 80) {
    alert = `⚠️ Warning: You've used ${percentUsed}% of your budget!`;
  } else if (percentUsed > 60) {
    alert = `💡 Heads up: ${percentUsed}% of budget used.`;
  }

  res.json({ expense, totalSpent, remaining, percentUsed, alert });
});

router.get("/status", (req, res) => {
  const totalSpent = expenses.reduce((sum, e) => sum + e.amount, 0);
  const remaining = totalBudget - totalSpent;
  const percentUsed =
    totalBudget > 0 ? ((totalSpent / totalBudget) * 100).toFixed(1) : 0;

  const byCategory = expenses.reduce((acc, e) => {
    acc[e.category] = (acc[e.category] || 0) + e.amount;
    return acc;
  }, {});

  res.json({ totalBudget, totalSpent, remaining, percentUsed, byCategory, expenses });
});

module.exports = router;