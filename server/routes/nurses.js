import express from "express";
import db from "../config/db.js";

const router = express.Router();

// GET ALL NURSES
router.get("/", async (req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT * FROM nurses ORDER BY id ASC"
    );

    res.json(rows);
  } catch (error) {
    console.error("Get Nurses Error:", error);
    res.status(500).json({ message: error.message });
  }
});

// ADD NURSE
router.post("/", async (req, res) => {
  try {
    const {
      full_name,
      gender,
      age,
      phone,
      address
    } = req.body;

    const [result] = await db.query(
      `INSERT INTO nurses
      (full_name, gender, age, phone, address)
      VALUES (?, ?, ?, ?, ?)`,
      [full_name, gender, age, phone, address]
    );

    res.status(201).json({
      message: "Nurse added successfully",
      id: result.insertId
    });
  } catch (error) {
    console.error("Add Nurse Error:", error);
    res.status(500).json({ message: error.message });
  }
});

// UPDATE NURSE
router.put("/:id", async (req, res) => {
  try {
    const {
      full_name,
      gender,
      age,
      phone,
      address
    } = req.body;

    await db.query(
      `UPDATE nurses SET
      full_name = ?,
      gender = ?,
      age = ?,
      phone = ?,
      address = ?
      WHERE id = ?`,
      [full_name, gender, age, phone, address, req.params.id]
    );

    res.json({ message: "Nurse updated successfully" });
  } catch (error) {
    console.error("Update Nurse Error:", error);
    res.status(500).json({ message: error.message });
  }
});

// DELETE NURSE
router.delete("/:id", async (req, res) => {
  try {
    await db.query(
      "DELETE FROM nurses WHERE id = ?",
      [req.params.id]
    );

    res.json({ message: "Nurse deleted successfully" });
  } catch (error) {
    console.error("Delete Nurse Error:", error);
    res.status(500).json({ message: error.message });
  }
});

export default router;