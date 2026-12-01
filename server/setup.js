// One-time setup: creates the database and tables, then adds the menu
// and two demo accounts. Run with: npm run db:setup
import { readFile } from "node:fs/promises";
import mysql from "mysql2/promise";
import bcrypt from "bcryptjs";
import { menuItems } from "./menuData.js";

const dbName = process.env.DB_NAME || "tasty_express";

const conn = await mysql.createConnection({
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  allowPublicKeyRetrieval: true,
  multipleStatements: true,
});

await conn.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\``);
await conn.query(`USE \`${dbName}\``);
await conn.query(await readFile(new URL("./schema.sql", import.meta.url), "utf8"));
console.log("✔ Tables created");

// Only add the menu the first time, so running setup again doesn't duplicate it.
const [[{ count }]] = await conn.query("SELECT COUNT(*) AS count FROM menu_items");
if (count === 0) {
  for (const item of menuItems) {
    await conn.query(
      `INSERT INTO menu_items (name, description, price, category, image_url, is_veg, is_popular)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [item.name, item.description, item.price, item.category, item.image, item.veg, item.popular]
    );
  }
  console.log(`✔ Added ${menuItems.length} menu items`);
}

const demoUsers = [
  { name: "Admin", email: "admin@tastyexpress.com", password: "admin1234", role: "admin" },
  { name: "Demo Customer", email: "demo@tastyexpress.com", password: "demo1234", role: "customer" },
];
for (const user of demoUsers) {
  const hash = await bcrypt.hash(user.password, 10);
  await conn.query("INSERT IGNORE INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)", [
    user.name,
    user.email,
    hash,
    user.role,
  ]);
}
console.log("✔ Demo accounts ready (admin@tastyexpress.com / demo@tastyexpress.com)");

await conn.end();
