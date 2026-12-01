import { Router } from "express";
import { pool } from "../db.js";
import { requireAdmin, requireLogin } from "../middleware/auth.js";
import { loadOrders } from "./orders.js";
import { toMenuItem } from "./menu.js";

const router = Router();
router.use(requireLogin, requireAdmin);

const STATUSES = ["placed", "confirmed", "preparing", "out_for_delivery", "delivered", "cancelled"];

// ---------- orders ----------

// GET /api/admin/orders — orders still being worked on
router.get("/orders", async (req, res) => {
  res.json({ orders: await loadOrders("WHERE o.status NOT IN ('delivered', 'cancelled')", []) });
});

// PATCH /api/admin/orders/:id/status  { status: "preparing" }
router.patch("/orders/:id/status", async (req, res) => {
  const { status } = req.body;
  if (!STATUSES.includes(status)) return res.status(400).json({ error: "Invalid status" });

  const [result] = await pool.query("UPDATE orders SET status = ? WHERE id = ?", [status, req.params.id]);
  if (result.affectedRows === 0) return res.status(404).json({ error: "Order not found" });

  const [order] = await loadOrders("WHERE o.id = ?", [req.params.id]);
  res.json({ order });
});

// ---------- menu ----------

// GET /api/admin/menu — every dish, including ones switched off
router.get("/menu", async (req, res) => {
  const [rows] = await pool.query("SELECT * FROM menu_items ORDER BY id");
  res.json({ items: rows.map(toMenuItem) });
});

// POST /api/admin/menu — add a dish
router.post("/menu", async (req, res) => {
  const { name, description = "", price, category, image = "", veg = true } = req.body;
  if (!name || name.trim().length < 2) return res.status(400).json({ error: "Please enter a dish name" });
  if (!category) return res.status(400).json({ error: "Please choose a category" });
  if (!Number.isInteger(price) || price < 1) return res.status(400).json({ error: "Price must be a whole number of rupees" });

  const [result] = await pool.query(
    "INSERT INTO menu_items (name, description, price, category, image_url, is_veg) VALUES (?, ?, ?, ?, ?, ?)",
    [name.trim(), description.trim(), price, category, image.trim(), Boolean(veg)]
  );
  const [rows] = await pool.query("SELECT * FROM menu_items WHERE id = ?", [result.insertId]);
  res.status(201).json({ item: toMenuItem(rows[0]) });
});

// PATCH /api/admin/menu/:id — change price, or switch popular / available on or off
router.patch("/menu/:id", async (req, res) => {
  const { price, popular, available } = req.body;

  if (price !== undefined) {
    if (!Number.isInteger(price) || price < 1) return res.status(400).json({ error: "Price must be a whole number of rupees" });
    await pool.query("UPDATE menu_items SET price = ? WHERE id = ?", [price, req.params.id]);
  }
  if (popular !== undefined) await pool.query("UPDATE menu_items SET is_popular = ? WHERE id = ?", [Boolean(popular), req.params.id]);
  if (available !== undefined) await pool.query("UPDATE menu_items SET is_available = ? WHERE id = ?", [Boolean(available), req.params.id]);

  const [rows] = await pool.query("SELECT * FROM menu_items WHERE id = ?", [req.params.id]);
  if (!rows[0]) return res.status(404).json({ error: "Dish not found" });
  res.json({ item: toMenuItem(rows[0]) });
});

// ---------- stats ----------

// GET /api/admin/stats — numbers for the Insights tab (cancelled orders don't count)
router.get("/stats", async (req, res) => {
  const [[today]] = await pool.query(
    `SELECT COUNT(*) AS orders, COALESCE(SUM(total), 0) AS revenue FROM orders
     WHERE DATE(created_at) = CURDATE() AND status <> 'cancelled'`
  );

  const [days] = await pool.query(
    `SELECT DATE_FORMAT(created_at, '%Y-%m-%d') AS day, SUM(total) AS revenue, COUNT(*) AS orders
     FROM orders WHERE created_at >= CURDATE() - INTERVAL 6 DAY AND status <> 'cancelled'
     GROUP BY day`
  );

  const [topItems] = await pool.query(
    `SELECT oi.name, SUM(oi.quantity) AS quantity, SUM(oi.quantity * oi.price) AS revenue
     FROM order_items oi JOIN orders o ON o.id = oi.order_id
     WHERE o.status <> 'cancelled'
     GROUP BY oi.name ORDER BY quantity DESC LIMIT 5`
  );

  const [[active]] = await pool.query(
    "SELECT COUNT(*) AS count FROM orders WHERE status NOT IN ('delivered', 'cancelled')"
  );

  // Build the last 7 days in order, with 0 for days that had no orders.
  const last7Days = [];
  for (let i = 6; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    const day = date.toLocaleDateString("en-CA"); // YYYY-MM-DD in local time
    const found = days.find((d) => d.day === day);
    last7Days.push({ day, revenue: Number(found?.revenue || 0), orders: Number(found?.orders || 0) });
  }

  const orders = Number(today.orders);
  const revenue = Number(today.revenue);
  res.json({
    today: { orders, revenue, averageOrderValue: orders ? Math.round(revenue / orders) : 0 },
    last7Days,
    topItems: topItems.map((t) => ({ name: t.name, quantity: Number(t.quantity), revenue: Number(t.revenue) })),
    activeOrders: Number(active.count),
  });
});

export default router;
