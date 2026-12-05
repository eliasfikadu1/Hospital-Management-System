import express from "express";
import cors from "cors";
import mysql from "mysql2/promise";
import dotenv from "dotenv";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

const db = await mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "",
  database: "hospitals"
});

console.log("MySQL Connected Successfully!");

app.get("/", (req, res) => {
  res.send("Hospital Management System Backend Running!");
});

app.listen(5000, () => {
  console.log("Server running on port 5000");
});