import express from "express";
import db from "../config/db.js";
import { verifyToken } from "../middleware/auth.js";

const router = express.Router();

// =====================================
// ADMIN CHECK
// =====================================
const adminOnly = (req, res, next) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({
      message: "Only admin can perform this action",
    });
  }
  next();
};

// =====================================
// GET ALL APPROVED DOCTORS
// =====================================
router.get("/", verifyToken, async (req, res) => {
  try {
    const [results] = await db.query(`
      SELECT
        d.id AS doctor_id,
        d.id,
        d.user_id,
        d.full_name,
        d.gender,
        d.specialization,
        d.department,
        d.phone,
        d.email,
        d.address,
        u.status,
        u.username
      FROM doctors d
      LEFT JOIN users u ON d.user_id = u.id
      WHERE u.role = 'doctor'
      AND u.status = 'approved'
      ORDER BY d.id ASC
    `);

    res.status(200).json(results);
  } catch (err) {
    console.error("Get Doctors Error:", err);
    res.status(500).json({
      message: "Failed to fetch doctors",
    });
  }
});

// =====================================
// GET PENDING DOCTORS
// =====================================
router.get("/pending", verifyToken, adminOnly, async (req, res) => {
  try {
    const [results] = await db.query(`
      SELECT
        d.*,
        u.username,
        u.email AS user_email,
        u.status
      FROM doctors d
      INNER JOIN users u ON d.user_id = u.id
      WHERE u.role = 'doctor'
      AND u.status = 'pending'
      ORDER BY d.id ASC
    `);

    res.json(results);
  } catch (err) {
    console.error("Pending Doctors Error:", err);
    res.status(500).json({
      message: "Failed to fetch pending doctors",
    });
  }
});

// =====================================
// APPROVE DOCTOR
// =====================================
router.put("/:id/approve", verifyToken, adminOnly, async (req, res) => {
  try {
    const [result] = await db.query(`
      UPDATE users u
      INNER JOIN doctors d ON d.user_id = u.id
      SET u.status = 'approved'
      WHERE d.id = ?
      AND u.role = 'doctor'
      AND u.status = 'pending'
    `, [req.params.id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Pending doctor not found",
      });
    }

    res.json({
      message: "Doctor approved successfully",
    });
  } catch (err) {
    console.error("Approve Doctor Error:", err);
    res.status(500).json({
      message: "Failed to approve doctor",
    });
  }
});

// =====================================
// GET SINGLE DOCTOR
// =====================================
router.get("/:id", verifyToken, async (req, res) => {
  try {
    const [results] = await db.query(`
      SELECT
        d.*,
        d.id AS doctor_id
      FROM doctors d
      INNER JOIN users u ON d.user_id = u.id
      WHERE d.id = ?
      AND u.status = 'approved'
    `, [req.params.id]);

    if (results.length === 0) {
      return res.status(404).json({
        message: "Doctor not found",
      });
    }

    res.json(results[0]);
  } catch (err) {
    console.error("Get Single Doctor Error:", err);
    res.status(500).json({
      message: "Failed to fetch doctor",
    });
  }
});

// =====================================
// ADD DOCTOR (ADMIN)
// =====================================
router.post("/", verifyToken, adminOnly, async (req, res) => {
  try {
    const {
      full_name,
      gender,
      specialization,
      department,
      phone,
      email,
      address,
    } = req.body;

    if (
      !full_name ||
      !gender ||
      !specialization ||
      !department ||
      !phone ||
      !email ||
      !address
    ) {
      return res.status(400).json({
        message: "All fields are required",
      });
    }
    const [result] = await db.query(`
      INSERT INTO doctors
      (full_name, gender, specialization, department,
       phone, email, address)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `, [
      full_name,
      gender,
      specialization,
      department,
      phone,
      email,
      address,
    ]);

    res.status(201).json({
      message: "Doctor added successfully",
      doctorId: result.insertId,
    });
  } catch (err) {
    console.error("Add Doctor Error:", err);
    res.status(500).json({
      message: "Failed to add doctor",
    });
  }
});

// =====================================
// UPDATE DOCTOR
// =====================================
router.put("/:id", verifyToken, adminOnly, async (req, res) => {
  try {
    const {
      full_name,
      gender,
      specialization,
      department,
      phone,
      email,
      address,
    } = req.body;

    if (
      !full_name ||
      !gender ||
      !specialization ||
      !department ||
      !phone ||
      !email ||
      !address
    ) {
      return res.status(400).json({
        message: "All fields are required",
      });
    }

    const [result] = await db.query(`
      UPDATE doctors SET
        full_name = ?,
        gender = ?,
        specialization = ?,
        department = ?,
        phone = ?,
        email = ?,
        address = ?
      WHERE id = ?
    `, [
      full_name,
      gender,
      specialization,
      department,
      phone,
      email,
      address,
      req.params.id,
    ]);

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Doctor not found",
      });
    }

    res.json({
      message: "Doctor updated successfully",
    });
  } catch (err) {
    console.error("Update Doctor Error:", err);
    res.status(500).json({
      message: "Failed to update doctor",
    });
  }
});

// =====================================
// DELETE DOCTOR
// =====================================
router.delete("/:id", verifyToken, adminOnly, async (req, res) => {
  try {
    const [result] = await db.query(
      "DELETE FROM doctors WHERE id = ?",
      [req.params.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Doctor not found",
      });
    }

    res.json({
      message: "Doctor deleted successfully",
    });
  } catch (err) {
    console.error("Delete Doctor Error:", err);
    res.status(500).json({
      message: "Failed to delete doctor",
    });
  }
});

export default router;