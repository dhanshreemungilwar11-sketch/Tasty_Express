import { Router } from "express";
import { pool } from "../db.js";

const router = Router();

// Turns a database row into the shape the React app uses.
export function toMenuItem(row) {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    price: row.price,
    category: row.category,
    image: row.image_url,
    veg: Boolean(row.is_veg),
    popular: Boolean(row.is_popular),
    available: Boolean(row.is_available),
  };
}

// GET /api/menu — everything customers can order right now
router.get("/", async (req, res) => {
  const [rows] = await pool.query("SELECT * FROM menu_items WHERE is_available = TRUE ORDER BY id");
  res.json({ items: rows.map(toMenuItem) });
});

export default router;
