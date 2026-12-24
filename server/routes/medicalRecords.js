import express from "express";
import db from "../config/db.js";
import { verifyToken } from "../middleware/auth.js";

const router = express.Router();

// GET ALL MEDICAL RECORDS
router.get("/", verifyToken, async (req, res) => {
  try {
    let sql;
    let params = [];

    if (req.user.role === "admin") {
      sql = `
        SELECT
          mr.*,
          p.full_name AS patient_name,
          d.full_name AS doctor_name
        FROM medical_records mr
        LEFT JOIN patients p ON mr.patient_id = p.id
        LEFT JOIN doctors d ON mr.doctor_id = d.id
        ORDER BY mr.id ASC
      `;

    } else if (req.user.role === "patient") {
      sql = `
        SELECT
          mr.*,
          p.full_name AS patient_name,
          d.full_name AS doctor_name
        FROM medical_records mr
        INNER JOIN patients p ON mr.patient_id = p.id
        LEFT JOIN doctors d ON mr.doctor_id = d.id
        WHERE p.user_id = ?
        ORDER BY mr.id ASC
      `;

      params = [req.user.id];

    } else if (req.user.role === "doctor") {
      sql = `
        SELECT
          mr.*,
          p.full_name AS patient_name,
          d.full_name AS doctor_name
        FROM medical_records mr
        INNER JOIN doctors d ON mr.doctor_id = d.id
        LEFT JOIN patients p ON mr.patient_id = p.id
        WHERE d.user_id = ?
        ORDER BY mr.id ASC
      `;

      params = [req.user.id];

    } else {
      return res.status(403).json({
        message: "Access denied"
      });
    }

    const [results] = await db.query(sql, params);

    res.status(200).json(results);

  } catch (err) {
    console.error("MEDICAL RECORDS ERROR:", err);

    res.status(500).json({
      message: "Failed to fetch medical records"
    });
  }
});

// ADD MEDICAL RECORD
router.post("/", verifyToken, async (req, res) => {
  try {
    // Admin only
    if (req.user.role !== "admin") {
      return res.status(403).json({
        message: "Only admin can add medical records"
      });
    }

    const {
      patient_id,
      doctor_id,
      diagnosis,
      symptoms,
      treatment,
      prescription,
      record_date
    } = req.body;

    if (!patient_id || !doctor_id || !diagnosis || !record_date) {
      return res.status(400).json({
        message: "Patient, Doctor, Diagnosis and Date are required"
      });
    }

    const sql = `
      INSERT INTO medical_records
      (patient_id, doctor_id, diagnosis, symptoms,
       treatment, prescription, record_date)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `;

    const [result] = await db.query(sql, [
      patient_id,
      doctor_id,
      diagnosis,
      symptoms || "",
      treatment || "",
      prescription || "",
      record_date
    ]);

    res.status(201).json({
      message: "Medical record added successfully",
      id: result.insertId
    });

  } catch (err) {
    console.error("Add Medical Record Error:", err);

    res.status(500).json({
      message: "Failed to add medical record",
      error: err.message
    });
  }
});

// UPDATE MEDICAL RECORD
router.put("/:id", verifyToken, async (req, res) => {
  try {
    // Admin only
    if (req.user.role !== "admin") {
      return res.status(403).json({
        message: "Only admin can update medical records"
      });
    }

    const { id } = req.params;

    const {
      patient_id,
      doctor_id,
      diagnosis,
      symptoms,
      treatment,
      prescription,
      record_date
    } = req.body;

    if (!patient_id || !doctor_id || !diagnosis || !record_date) {
      return res.status(400).json({
        message: "Patient, Doctor, Diagnosis and Date are required"
      });
    }

    const sql = `
      UPDATE medical_records
      SET patient_id = ?,
          doctor_id = ?,
          diagnosis = ?,
          symptoms = ?,
          treatment = ?,
          prescription = ?,
          record_date = ?
      WHERE id = ?
    `;

    const [result] = await db.query(sql, [
      patient_id,
      doctor_id,
      diagnosis,
      symptoms || "",
      treatment || "",
      prescription || "",
      record_date,
      id
    ]);

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Medical record not found"
      });
    }

    res.json({
      message: "Medical record updated successfully"
    });

  } catch (err) {
    console.error("Update Medical Record Error:", err);

    res.status(500).json({
      message: "Failed to update medical record",
      error: err.message
    });
  }
});

// DELETE MEDICAL RECORD
router.delete("/:id", verifyToken, async (req, res) => {
  try {
    // Admin only
    if (req.user.role !== "admin") {
      return res.status(403).json({
        message: "Only admin can delete medical records"
      });
    }

    const { id } = req.params;

    const [result] = await db.query(
      "DELETE FROM medical_records WHERE id = ?",
      [id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Medical record not found"
      });
    }

    res.json({
      message: "Medical record deleted successfully"
    });

  } catch (err) {
    console.error("Delete Medical Record Error:", err);

    res.status(500).json({
      message: "Failed to delete medical record",
    });
  }
});
export default router;