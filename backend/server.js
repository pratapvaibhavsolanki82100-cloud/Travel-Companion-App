require("dotenv").config();
const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

app.use("/api/chat", require("./routes/chat"));

app.get("/api/health", (req, res) => res.json({ status: "ok" }));

app.get("/api/budget/status", (req, res) => {
  res.json({ totalBudget: 0, totalSpent: 0, remaining: 0, percentUsed: 0, byCategory: {}, expenses: [] });
});
app.post("/api/budget/set", (req, res) => {
  res.json({ message: "ok", totalBudget: req.body.budget });
});
app.post("/api/budget/add", (req, res) => {
  res.json({ totalSpent: 0, remaining: 0, percentUsed: 0 });
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`✅ Server running at http://localhost:${PORT}`));
