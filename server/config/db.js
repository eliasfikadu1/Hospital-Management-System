import mysql from "mysql2/promise";
import dotenv from "dotenv";
import { fileURLToPath } from "node:url";

dotenv.config({
  path: fileURLToPath(new URL("../.env", import.meta.url))
});

console.log("DB HOST:", process.env.DB_HOST || "MISSING");
console.log("DB PORT:", process.env.DB_PORT || "MISSING");
console.log("DB USER:", process.env.DB_USER || "MISSING");
console.log("DB NAME:", process.env.DB_NAME || "MISSING");

const db = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  connectTimeout: 15000
});

db.getConnection()
  .then((connection) => {
    console.log("Railway MySQL Connected Successfully");
    connection.release();
  })
  .catch((error) => {
    console.error("MySQL Connection Error:", error.message);
  });

export default db;