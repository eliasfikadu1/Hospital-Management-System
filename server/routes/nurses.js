import express from "express";
import db from "../config/db.js";
import { verifyToken } from "../middleware/auth.js";

const router = express.Router();

// ADMIN CHECK
const adminOnly = (req, res, next) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({
      message: "Access denied. Admin only."
    });
  }
  next();
};

// =====================================
// GET APPROVED NURSES
// =====================================
router.get("/", verifyToken, adminOnly, async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT n.*
      FROM nurses n
      LEFT JOIN users u ON n.user_id = u.id
      WHERE u.id IS NULL OR u.status = 'approved'
      ORDER BY n.id ASC
    `);

    res.json(rows);
  } catch (error) {
    console.error("Get Nurses Error:", error);
    res.status(500).json({
      message: "Failed to fetch nurses"
    });
  }
});

// =====================================
// GET PENDING NURSES
// =====================================
router.get("/pending", verifyToken, adminOnly, async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT n.*, u.username, u.email, u.status
      FROM nurses n
      INNER JOIN users u ON n.user_id = u.id
      WHERE u.role = 'nurse'
      AND u.status = 'pending'
      ORDER BY n.id DESC
    `);

    res.json(rows);
  } catch (error) {
    console.error("Get Pending Nurses Error:", error);
    res.status(500).json({
      message: "Failed to fetch pending nurses"
    });
  }
});

// =====================================
// APPROVE NURSE
// =====================================
router.put("/:id/approve", verifyToken, adminOnly, async (req, res) => {
  try {
    const [result] = await db.query(`
      UPDATE users u
      INNER JOIN nurses n ON n.user_id = u.id
      SET u.status = 'approved'
      WHERE n.id = ?
      AND u.role = 'nurse'
      AND u.status = 'pending'
    , [req.params.id]`);

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Pending nurse not found or already approved"
      });
    }

    res.json({
      message: "Nurse approved successfully"
    });
  } catch (error) {
    console.error("Approve Nurse Error:", error);
    res.status(500).json({
      message: "Failed to approve nurse"
    });
  }
});

// =====================================
// ADD NURSE - ADMIN ONLY
// =====================================
router.post("/", verifyToken, adminOnly, async (req, res) => {
  try {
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
      VALUES (?, ?, ?, ?, ?)
    , `[
      full_name,
      gender ?? null,
      age ?? null,
      phone ?? null,
      address ?? null
    ]);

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

// =====================================
// UPDATE NURSE - ADMIN ONLY
// =====================================
router.put("/:id", verifyToken, adminOnly, async (req, res) => {
  try {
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
      WHERE id = ?
    ,` [
      full_name,
      gender ?? null,
      age ?? null,
      phone ?? null,
      address ?? null,
      req.params.id
    ]);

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

// =====================================
// DELETE NURSE - ADMIN ONLY
// =====================================
router.delete("/:id", verifyToken, adminOnly, async (req, res) => {
  try {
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