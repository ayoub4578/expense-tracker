require("dotenv").config();
const express = require("express");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const db = require("./db");

const app = express();

app.use(cors());
app.use(express.json());

function auth(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;

  if (!token) {
    return res.status(401).json({ error: "Login required" });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = payload.userId;
    next();
  } catch (err) {
    res.status(401).json({ error: "Invalid or expired token" });
  }
}

app.get("/", (req, res) => {
  res.send("Expense tracker API is running");
});

// Register
app.post("/api/auth/register", (req, res) => {
  const { email, password } = req.body;

  if (!email || !password || password.length < 6) {
    return res
      .status(400)
      .json({ error: "Email and a password of at least 6 characters are required" });
  }

  const existing = db.prepare("SELECT id FROM users WHERE email = ?").get(email);
  if (existing) {
    return res.status(409).json({ error: "Email already registered" });
  }

  const hash = bcrypt.hashSync(password, 10);
  const result = db
    .prepare("INSERT INTO users (email, password) VALUES (?, ?)")
    .run(email, hash);

  res.status(201).json({ id: result.lastInsertRowid, email });
});

// Login
app.post("/api/auth/login", (req, res) => {
  const { email, password } = req.body;

  const user = db.prepare("SELECT * FROM users WHERE email = ?").get(email);
  if (!user || !bcrypt.compareSync(password || "", user.password)) {
    return res.status(401).json({ error: "Invalid email or password" });
  }

  const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });

 res.json({ token, email: user.email });
});

// Get my expenses
app.get("/api/expenses", auth, (req, res) => {
  const expenses = db
    .prepare("SELECT id, title, amount, category, date FROM expenses WHERE user_id = ? ORDER BY date DESC")
    .all(req.userId);
  res.json(expenses);
});

// Add an expense
app.post("/api/expenses", auth, (req, res) => {
  const { title, amount, category, date } = req.body;

  if (!title || typeof amount !== "number" || !category || !date) {
    return res
      .status(400)
      .json({ error: "title, amount, category and date are required" });
  }

  const result = db
    .prepare("INSERT INTO expenses (user_id, title, amount, category, date) VALUES (?, ?, ?, ?, ?)")
    .run(req.userId, title, amount, category, date);

  res.status(201).json({ id: result.lastInsertRowid, title, amount, category, date });
});

// Update an expense
app.put("/api/expenses/:id", auth, (req, res) => {
  const { title, amount, category, date } = req.body;

  if (!title || typeof amount !== "number" || !category || !date) {
    return res
      .status(400)
      .json({ error: "title, amount, category and date are required" });
  }

  const result = db
    .prepare("UPDATE expenses SET title = ?, amount = ?, category = ?, date = ? WHERE id = ? AND user_id = ?")
    .run(title, amount, category, date, req.params.id, req.userId);

  if (result.changes === 0) {
    return res.status(404).json({ error: "Expense not found" });
  }

  res.json({ id: Number(req.params.id), title, amount, category, date });
});

// Delete an expense
app.delete("/api/expenses/:id", auth, (req, res) => {
  const result = db
    .prepare("DELETE FROM expenses WHERE id = ? AND user_id = ?")
    .run(req.params.id, req.userId);

  if (result.changes === 0) {
    return res.status(404).json({ error: "Expense not found" });
  }

  res.status(204).end();
});

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});