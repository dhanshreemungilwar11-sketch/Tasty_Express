import mysql from "mysql2/promise";

// Connection settings come from the .env file.
export const pool = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "tasty_express",
  // Needed for MySQL 8's default login method on a local install.
  allowPublicKeyRetrieval: true,
});
