import { Router } from "express";
import { pool } from "../db.js";
import { requireLogin } from "../middleware/auth.js";

const router = Router();
router.use(requireLogin);

const DELIVERY_FEE = 25;
const FREE_DELIVERY_ABOVE = 299;

// Loads orders together with their items and returns them in the shape the React app uses.
export async function loadOrders(whereSql, params) {
  const [orders] = await pool.query(
    `SELECT o.*, u.name AS customer_name FROM orders o
     JOIN users u ON u.id = o.user_id
     ${whereSql} ORDER BY o.created_at DESC, o.id DESC`,
    params
  );
  if (orders.length === 0) return [];

  const [items] = await pool.query("SELECT * FROM order_items WHERE order_id IN (?)", [orders.map((o) => o.id)]);

  return orders.map((o) => ({
    id: o.id,
    status: o.status,
    subtotal: o.subtotal,
    deliveryFee: o.delivery_fee,
    total: o.total,
    address: o.address,
    phone: o.phone,
    paymentMethod: o.payment_method,
    notes: o.notes,
    customerName: o.customer_name,
    userId: o.user_id,
    createdAt: o.created_at,
    updatedAt: o.updated_at,
    items: items
      .filter((i) => i.order_id === o.id)
      .map((i) => ({ menuItemId: i.menu_item_id, name: i.name, price: i.price, quantity: i.quantity })),
  }));
}

// POST /api/orders — place an order
// The browser only sends item ids and quantities. Prices are read from the
// database here, so nobody can change what they pay by editing the request.
router.post("/", async (req, res) => {
  const { items = [], address = "", phone: rawPhone = "", paymentMethod = "cod", notes = "" } = req.body;

  if (!Array.isArray(items) || items.length === 0) return res.status(400).json({ error: "Your cart is empty" });
  if (address.trim().length < 10) return res.status(400).json({ error: "Please enter your full delivery address" });
  // Accept "+91 98765 43210", "098765-43210" etc. and store the plain 10 digits.
  let phone = String(rawPhone).replace(/\D/g, "");
  if (phone.length === 12 && phone.startsWith("91")) phone = phone.slice(2);
  if (phone.length === 11 && phone.startsWith("0")) phone = phone.slice(1);
  if (!/^[6-9]\d{9}$/.test(phone)) return res.status(400).json({ error: "Please enter a valid 10-digit mobile number" });
  if (!["cod", "upi_on_delivery"].includes(paymentMethod)) return res.status(400).json({ error: "Invalid payment method" });

  const ids = items.map((i) => Number(i.menuItemId));
  const [menuRows] = await pool.query("SELECT * FROM menu_items WHERE id IN (?) AND is_available = TRUE", [ids]);

  const lines = [];
  for (const { menuItemId, quantity } of items) {
    const menuItem = menuRows.find((m) => m.id === Number(menuItemId));
    const qty = Number(quantity);
    if (!menuItem) return res.status(400).json({ error: "Some items in your cart are no longer available" });
    if (!Number.isInteger(qty) || qty < 1 || qty > 20) return res.status(400).json({ error: "Invalid quantity" });
    lines.push({ menuItem, qty });
  }

  const subtotal = lines.reduce((sum, l) => sum + l.menuItem.price * l.qty, 0);
  const deliveryFee = subtotal >= FREE_DELIVERY_ABOVE ? 0 : DELIVERY_FEE;
  const total = subtotal + deliveryFee;

  // Save the order and its items together: if anything fails, nothing is saved.
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [result] = await conn.query(
      `INSERT INTO orders (user_id, subtotal, delivery_fee, total, address, phone, payment_method, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [req.user.id, subtotal, deliveryFee, total, address.trim(), phone, paymentMethod, notes.trim() || null]
    );
    for (const { menuItem, qty } of lines) {
      await conn.query("INSERT INTO order_items (order_id, menu_item_id, name, price, quantity) VALUES (?, ?, ?, ?, ?)", [
        result.insertId,
        menuItem.id,
        menuItem.name,
        menuItem.price,
        qty,
      ]);
    }
    await conn.commit();

    const [order] = await loadOrders("WHERE o.id = ?", [result.insertId]);
    res.status(201).json({ order });
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
});

// GET /api/orders — the logged-in customer's orders
router.get("/", async (req, res) => {
  res.json({ orders: await loadOrders("WHERE o.user_id = ?", [req.user.id]) });
});

// GET /api/orders/:id — one order (only your own)
router.get("/:id", async (req, res) => {
  const [order] = await loadOrders("WHERE o.id = ? AND o.user_id = ?", [req.params.id, req.user.id]);
  if (!order) return res.status(404).json({ error: "Order not found" });
  res.json({ order });
});

// PATCH /api/orders/:id/cancel — customers can cancel until the restaurant accepts
router.patch("/:id/cancel", async (req, res) => {
  const [result] = await pool.query(
    "UPDATE orders SET status = 'cancelled' WHERE id = ? AND user_id = ? AND status = 'placed'",
    [req.params.id, req.user.id]
  );
  if (result.affectedRows === 0) {
    return res.status(400).json({ error: "This order can't be cancelled any more" });
  }
  const [order] = await loadOrders("WHERE o.id = ?", [req.params.id]);
  res.json({ order });
});

export default router;
