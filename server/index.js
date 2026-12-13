const express = require("express");
const db = require("./db");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("Expense tracker API is running");
});

// Get all expenses
app.get("/api/expenses", (req, res) => {
  const expenses = db
    .prepare("SELECT * FROM expenses ORDER BY date DESC")
    .all();
  res.json(expenses);
});

// Add a new expense
app.post("/api/expenses", (req, res) => {
  const { title, amount, category, date } = req.body;

  if (!title || typeof amount !== "number" || !category || !date) {
    return res
      .status(400)
      .json({ error: "title, amount, category and date are required" });
  }

  const result = db
    .prepare(
      "INSERT INTO expenses (title, amount, category, date) VALUES (?, ?, ?, ?)"
    )
    .run(title, amount, category, date);

  res.status(201).json({
    id: result.lastInsertRowid,
    title,
    amount,
    category,
    date,
  });
});

// Delete an expense
app.delete("/api/expenses/:id", (req, res) => {
  const result = db
    .prepare("DELETE FROM expenses WHERE id = ?")
    .run(req.params.id);

  if (result.changes === 0) {
    return res.status(404).json({ error: "Expense not found" });
  }

  res.status(204).end();
});

// Update an expense
app.put("/api/expenses/:id", (req, res) => {
  const { title, amount, category, date } = req.body;

  if (!title || typeof amount !== "number" || !category || !date) {
    return res
      .status(400)
      .json({ error: "title, amount, category and date are required" });
  }

  const result = db
    .prepare(
      "UPDATE expenses SET title = ?, amount = ?, category = ?, date = ? WHERE id = ?"
    )
    .run(title, amount, category, date, req.params.id);

  if (result.changes === 0) {
    return res.status(404).json({ error: "Expense not found" });
  }

  res.json({ id: Number(req.params.id), title, amount, category, date });
});

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});