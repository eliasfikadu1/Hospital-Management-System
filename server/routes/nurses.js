import express from "express";
import db from "../config/db.js";
import { verifyToken } from "../middleware/auth.js";

const router = express.Router();

// GET ALL NURSES - ADMIN ONLY
router.get("/", verifyToken, async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({
        message: "Access denied. Admin only."
      });
    }

    const [rows] = await db.query(
      "SELECT * FROM nurses ORDER BY id ASC"
    );

    res.json(rows);
  } catch (error) {
    console.error("Get Nurses Error:", error);
    res.status(500).json({
      message: "Failed to fetch nurses"
    });
  }
});

// ADD NURSE - ADMIN ONLY
router.post("/", verifyToken, async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({
        message: "Only admin can add nurses"
      });
    }

    const {
      full_name,
      gender,
      age,
      phone,
      address
    } = req.body;

    if (!full_name) {
      return res.status(400).json({
        message: "Nurse name is required"
      });
    }

    const [result] = await db.query(`
      INSERT INTO nurses
      (full_name, gender, age, phone, address)
      VALUES (?, ?, ?, ?, ?),
      [
        full_name,
        gender ?? null,
        age ?? null,
        phone ?? null,
        address ?? null
      ]
    `);

    res.status(201).json({
      message: "Nurse added successfully",
      id: result.insertId
    });
  } catch (error) {
    console.error("Add Nurse Error:", error);
    res.status(500).json({
      message: "Failed to add nurse"
    });
  }
});

// UPDATE NURSE - ADMIN ONLY
router.put("/:id", verifyToken, async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({
        message: "Only admin can update nurses"
      });
    }

    const {
      full_name,
      gender,
      age,
      phone,
      address
    } = req.body;

    if (!full_name) {
      return res.status(400).json({
        message: "Nurse name is required"
      });
    }

    const [result] = await db.query(`
      UPDATE nurses SET
      full_name = ?,
      gender = ?,
      age = ?,
      phone = ?,
      address = ?
      WHERE id = ?`,
      [
        full_name,
        gender ?? null,
        age ?? null,
        phone ?? null,
        address ?? null,
        req.params.id
      ]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Nurse not found"
      });
    }

    res.json({
      message: "Nurse updated successfully"
    });
  } catch (error) {
    console.error("Update Nurse Error:", error);
    res.status(500).json({
      message: "Failed to update nurse"
    });
  }
});

// DELETE NURSE - ADMIN ONLY
router.delete("/:id", verifyToken, async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({
        message: "Only admin can delete nurses"
      });
    }

    const [result] = await db.query(
      "DELETE FROM nurses WHERE id = ?",
      [req.params.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Nurse not found"
      });
    }

    res.json({
      message: "Nurse deleted successfully"
    });
  } catch (error) {
    console.error("Delete Nurse Error:", error);
    res.status(500).json({
      message: "Failed to delete nurse"
    });
  }
});

export default router;