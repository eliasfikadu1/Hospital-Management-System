import express from "express";
import db from "../config/db.js";

const router = express.Router();

// GET ALL MEDICAL RECORDS
router.get("/", async (req, res) => {
  try {
    const sql = `
      SELECT
        mr.*,
        p.full_name AS patient_name,
        d.full_name AS doctor_name
      FROM medical_records mr
      LEFT JOIN patients p ON mr.patient_id = p.id
      LEFT JOIN doctors d ON mr.doctor_id = d.id
      ORDER BY mr.id ASC
    `;

    const [results] = await db.query(sql);
    res.status(200).json(results);
  } catch (err) {
    console.error("Fetch Medical Records Error:", err);
    res.status(500).json({
      message: "Failed to fetch medical records",
      error: err.message
    });
  }
});

// ADD MEDICAL RECORD
router.post("/", async (req, res) => {
  try {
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
  console.error("MEDICAL RECORDS ERROR:", {
    message: err.message,
    code: err.code,
    errors: err.errors?.map(e => ({
      message: e.message,
      code: e.code
    }))
  });

  res.status(500).json({
    message: "Failed to fetch medical records",
    error: err.message || err.code || "Unknown database error"
  });
}

// UPDATE MEDICAL RECORD
router.put("/:id", async (req, res) => {
  try {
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
router.delete("/:id", async (req, res) => {
  try {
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
      error: err.message
    });
  }
});

export default router;