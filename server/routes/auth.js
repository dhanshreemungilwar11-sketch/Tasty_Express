import { Router } from "express";
import bcrypt from "bcryptjs";
import { pool } from "../db.js";
import { createToken, requireLogin } from "../middleware/auth.js";

const router = Router();

const publicUser = (u) => ({ id: u.id, name: u.name, email: u.email, role: u.role });

// POST /api/auth/register
router.post("/register", async (req, res) => {
  const name = req.body.name?.trim();
  const email = req.body.email?.trim().toLowerCase();
  const password = req.body.password || "";

  if (!name || name.length < 2) return res.status(400).json({ error: "Please enter your name" });
  if (!/^\S+@\S+\.\S+$/.test(email || "")) return res.status(400).json({ error: "Please enter a valid email" });
  if (password.length < 8) return res.status(400).json({ error: "Password must be at least 8 characters" });

  const [existing] = await pool.query("SELECT id FROM users WHERE email = ?", [email]);
  if (existing.length) return res.status(409).json({ error: "An account with this email already exists" });

  const hash = await bcrypt.hash(password, 10);
  const [result] = await pool.query("INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)", [
    name,
    email,
    hash,
  ]);

  const user = { id: result.insertId, name, email, role: "customer" };
  res.status(201).json({ token: createToken(user), user: publicUser(user) });
});

// POST /api/auth/login
router.post("/login", async (req, res) => {
  const email = req.body.email?.trim().toLowerCase();
  const [rows] = await pool.query("SELECT * FROM users WHERE email = ?", [email]);
  const user = rows[0];

  if (!user || !(await bcrypt.compare(req.body.password || "", user.password_hash))) {
    return res.status(401).json({ error: "Incorrect email or password" });
  }
  res.json({ token: createToken(user), user: publicUser(user) });
});

// GET /api/auth/me — who is logged in
router.get("/me", requireLogin, async (req, res) => {
  const [rows] = await pool.query("SELECT * FROM users WHERE id = ?", [req.user.id]);
  if (!rows[0]) return res.status(401).json({ error: "Account not found" });
  res.json({ user: publicUser(rows[0]) });
});

export default router;
