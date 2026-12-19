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
      return res.status(403).json({
        message: "Access denied"
      });
    }

    const [results] = await db.query(sql, params);
    res.json(results);

  } catch (err) {
    console.error("Patients fetch error:", err);
    res.status(500).json({
      message: "Failed to fetch patients"
    });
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
        WHERE full_name LIKE ?
        OR phone LIKE ?
        ORDER BY id ASC
      `;
      params = [search, search];

    } else if (req.user.role === "patient") {
      sql = `
        SELECT * FROM patients
        WHERE user_id = ?
        AND (
          full_name LIKE ?
          OR phone LIKE ?
        )
      `;
      params = [req.user.id, search, search];

    } else {
      return res.status(403).json({
        message: "Access denied"
      });
    }

    const [results] = await db.query(sql, params);
    res.json(results);

  } catch (err) {
    console.error("Patient search error:", err);
    res.status(500).json({
      message: "Search failed"
    });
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
      full_name,
      gender,
      age,
      phone,
      address
    } = req.body;

    if (!full_name) {
      return res.status(400).json({
        message: "Patient name is required"
      });
    }

    const [result] = await db.query(`
      INSERT INTO patients
       (full_name, gender, age, phone, address)
       VALUES (?, ?, ?, ?, ?)`,
      [
        full_name,
        gender ?? null,
        age ?? null,
        phone ?? null,
        address ?? null
      ]
    );

    res.status(201).json({
      message: "Patient registered successfully",
      patientId: result.insertId
    });

  } catch (err) {
    console.error(err);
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

    const [result] = await db.query(`
      UPDATE patients
       SET full_name = ?, gender = ?, age = ?, phone = ?, address = ?
       WHERE id = ?`,
      [full_name, gender, age, phone, address, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Patient not found"
      });
    }

    res.json({
      message: "Patient updated successfully!"
    });

  } catch (err) {
    console.error(err);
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

    res.json({
      message: "Patient deleted successfully!"
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({
      message: "Failed to delete patient"
    });
  }
});

export default router;