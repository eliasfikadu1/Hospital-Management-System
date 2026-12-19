import express from "express";
import db from "../config/db.js";
import { verifyToken } from "../middleware/auth.js";

const router = express.Router();

// GET PATIENTS
router.get("/", verifyToken, async (req, res) => {
  try {
    let sql;
    let params = [];

    if (req.user.role === "patient") {
      sql = `
        SELECT * FROM patients
        WHERE user_id = ?
      `;
      params = [req.user.id];

    } else if (req.user.role === "admin") {
      sql = "SELECT * FROM patients ORDER BY id ASC";

    } else {
      return res.status(403).json({ message: "Access denied" });
    }

    const [results] = await db.query(sql, params);
    res.json(results);

  } catch (err) {
    console.error("Patients fetch error:", err);
    res.status(500).json({ message: "Failed to fetch patients" });
  }
});

// GET UNLINKED PATIENT ACCOUNTS - ADMIN ONLY
router.get("/available-users", verifyToken, async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({ message: "Admin access only" });
    }

    const [users] = await db.query(`
      SELECT id, full_name, email
      FROM users
      WHERE role = 'patient'
      AND id NOT IN (
        SELECT user_id FROM patients
        WHERE user_id IS NOT NULL
      )
      ORDER BY id ASC
    `);

    res.json(users);

  } catch (err) {
    console.error("Available users error:", err);
    res.status(500).json({ message: "Failed to fetch patient accounts" });
  }
});

// SEARCH PATIENT
router.get("/search", verifyToken, async (req, res) => {
  try {
    const search = `%${req.query.q || ""}%`;

    let sql;
    let params;

    if (req.user.role === "admin") {
      sql = `
        SELECT * FROM patients
        WHERE full_name LIKE ? OR phone LIKE ?
        ORDER BY id ASC
      `;
      params = [search, search];

    } else if (req.user.role === "patient") {
      sql = `
        SELECT * FROM patients
        WHERE user_id = ?
        AND (full_name LIKE ? OR phone LIKE ?)
      `;
      params = [req.user.id, search, search];

    } else {
      return res.status(403).json({ message: "Access denied" });
    }

    const [results] = await db.query(sql, params);
    res.json(results);

  } catch (err) {
    console.error("Patient search error:", err);
    res.status(500).json({ message: "Search failed" });
  }
});

// REGISTER PATIENT - ADMIN ONLY
router.post("/", verifyToken, async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({
        message: "Only admin can register patients"
      });
    }

    const {
      user_id,
      full_name,
      gender,
      age,
      phone,
      address
    } = req.body;

    if (!user_id || !full_name || !gender ||
        age === undefined || age === null 
       || !phone || !address) {
      return res.status(400).json({
        message: "All patient fields and account selection are required"
      });
    }

    const patientAge = Number(age);

    if (!Number.isInteger(patientAge) || patientAge < 0) {
      return res.status(400).json({
        message: "Please enter a valid patient age"
      });
    }

    // Verify patient account
    const [users] = await db.query(
      "SELECT id FROM users WHERE id = ? AND role = 'patient'",
      [user_id]
    );

    if (users.length === 0) {
      return res.status(404).json({
        message: "Patient account not found"
      });
    }

    // Check if account is already linked
    const [existing] = await db.query(
      "SELECT id FROM patients WHERE user_id = ?",
      [user_id]
    );

    if (existing.length > 0) {
      return res.status(409).json({
        message: "This patient account is already linked"
      });
    }

    const [result] = await db.query(`
      INSERT INTO patients
       (user_id, full_name, gender, age, phone, address)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        user_id,
        full_name.trim(),
        gender,
        patientAge,
        phone.trim(),
        address.trim()
      ]
    );
    res.status(201).json({
      message: "Patient registered and account linked successfully",
      patientId: result.insertId
    });

  } catch (err) {
    console.error("Patient registration error:", err);
    res.status(500).json({
      message: "Failed to register patient"
    });
  }
});

// UPDATE PATIENT - ADMIN ONLY
router.put("/:id", verifyToken, async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({
        message: "Only admin can update patients"
      });
    }

    const { id } = req.params;
    const { full_name, gender, age, phone, address } = req.body;

    if (!full_name || !gender || age === undefined ||
        age === null || !phone || !address) {
      return res.status(400).json({
        message: "All patient fields are required"
      });
    }

    const patientAge = Number(age);

    if (!Number.isInteger(patientAge) || patientAge < 0) {
      return res.status(400).json({
        message: "Invalid patient age"
      });
    }

    const [result] = await db.query(`
      UPDATE patients
       SET full_name = ?, gender = ?, age = ?, phone = ?, address = ?
       WHERE id = ?`,
      [
        full_name.trim(),
        gender,
        patientAge,
        phone.trim(),
        address.trim(),
        id
      ]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Patient not found"
      });
    }

    res.json({ message: "Patient updated successfully" });

  } catch (err) {
    console.error("Patient update error:", err);
    res.status(500).json({
      message: "Failed to update patient"
    });
  }
});

// DELETE PATIENT - ADMIN ONLY
router.delete("/:id", verifyToken, async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({
        message: "Only admin can delete patients"
      });
    }

    const { id } = req.params;

    const [result] = await db.query(
      "DELETE FROM patients WHERE id = ?",
      [id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Patient not found"
      });
    }

    res.json({ message: "Patient deleted successfully" });

  } catch (err) {
    console.error("Patient delete error:", err);
    res.status(500).json({
      message: "Failed to delete patient"
    });
  }
});

export default router;