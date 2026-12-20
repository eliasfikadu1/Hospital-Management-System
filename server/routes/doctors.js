import express from "express";
import db from "../config/db.js";
import { verifyToken } from "../middleware/auth.js";

const router = express.Router();

// =====================================
// DOCTOR MANAGEMENT API
// =====================================

// GET ALL DOCTORS
router.get("/", verifyToken, async (req, res) => {
  try {
    console.log("DOCTOR API USER:", req.user);

    const [results] = await db.query(
      "SELECT * FROM doctors ORDER BY id ASC"
    );

    res.json(results);
  } catch (err) {
    console.error("Get Doctors Error:", err);
    res.status(500).json({
      message: "Failed to fetch doctors"
    });
  }
});

// GET SINGLE DOCTOR
router.get("/:id", verifyToken, async (req, res) => {
  try {
    const [results] = await db.query(
      "SELECT * FROM doctors WHERE id = ?",
      [req.params.id]
    );

    if (results.length === 0) {
      return res.status(404).json({
        message: "Doctor not found"
      });
    }

    res.json(results[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({
      message: "Failed to fetch doctor"
    });
  }
});

// ADD DOCTOR
router.post("/", verifyToken, async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({
        message: "Only admin can add doctors"
      });
    }

    const {
      full_name,
      gender,
      specialization,
      department,
      phone,
      email,
      address
    } = req.body;

    if (
      !full_name || !gender || !specialization ||
      !department || !phone || !email || !address
    ) {
      return res.status(400).json({
        message: "All fields are required"
      });
    }

    const [result] = await db.query(`
      INSERT INTO doctors
      (full_name, gender, specialization, department,
      phone, email, address)
      VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        full_name,
        gender,
        specialization,
        department,
        phone,
        email,
        address
      ]
    );

    res.status(201).json({
      message: "Doctor added successfully",
      doctorId: result.insertId
    });
  } catch (err) {
    console.error("Add Doctor Error:", err);
    res.status(500).json({
      message: "Failed to add doctor"
    });
  }
});

// UPDATE DOCTOR
router.put("/:id", verifyToken, async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({
        message: "Only admin can update doctors"
      });
    }

    const {
      full_name,
      gender,
      specialization,
      department,
      phone,
      email,
      address
    } = req.body;

    if (
      !full_name || !gender || !specialization ||
      !department || !phone || !email || !address
    ) {
      return res.status(400).json({
        message: "All fields are required"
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
      WHERE id = ?`,
      [
        full_name,
        gender,
        specialization,
        department,
        phone,
        email,
        address,
        req.params.id
      ]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Doctor not found"
      });
    }

    res.json({
      message: "Doctor updated successfully"
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      message: "Failed to update doctor"
    });
  }
});

// DELETE DOCTOR
router.delete("/:id", verifyToken, async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({
        message: "Only admin can delete doctors"
      });
    }

    const [result] = await db.query(
      "DELETE FROM doctors WHERE id = ?",
      [req.params.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Doctor not found"
      });
    }
    res.json({
      message: "Doctor deleted successfully"
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      message: "Failed to delete doctor"
    });
  }
});

export default router;