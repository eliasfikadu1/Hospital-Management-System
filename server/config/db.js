import mysql from "mysql2/promise";
import dotenv from "dotenv";

dotenv.config();

const db = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "hospital",
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Test Database Connection
try {
  const connection = await db.getConnection();
  console.log("MySQL Database Connected Successfully!");
  connection.release();
} catch (error) {
  console.error("MySQL Connection Error:", error.message);
}

export default db;