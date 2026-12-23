import express from "express";
import db from "../config/db.js";
import { verifyToken } from "../middleware/auth.js";

const router = express.Router();

// =====================================
// GET ALL / ROLE BASED PRESCRIPTIONS
// =====================================
router.get("/", verifyToken, async (req, res) => {
  try {
    let sql;
    let params = [];

    if (req.user.role === "admin") {
      sql = `
        SELECT
          pr.*,
          p.full_name AS patient_name,
          d.full_name AS doctor_name
        FROM prescriptions pr
        LEFT JOIN patients p ON pr.patient_id = p.id
        LEFT JOIN doctors d ON pr.doctor_id = d.doctor_id
        ORDER BY pr.prescriptions_id ASC
      `;
    } else if (req.user.role === "patient") {
      sql = `
        SELECT
          pr.*,
          p.full_name AS patient_name,
          d.full_name AS doctor_name
        FROM prescriptions pr
        INNER JOIN patients p ON pr.patient_id = p.id
        LEFT JOIN doctors d ON pr.doctor_id = d.doctor_id
        WHERE p.user_id = ?
        ORDER BY pr.prescriptions_id ASC
      `;

      params = [req.user.id];

    } else if (req.user.role === "doctor") {
      sql = `
        SELECT
          pr.*,
          p.full_name AS patient_name,
          d.full_name AS doctor_name
        FROM prescriptions pr
        INNER JOIN doctors d ON pr.doctor_id = d.doctor_id
        LEFT JOIN patients p ON pr.patient_id = p.id
        WHERE d.user_id = ?
        ORDER BY pr.prescriptions_id ASC
      `;

      params = [req.user.id];

    } else {
      return res.status(403).json({
        message: "Access denied"
      });
    }

    const [rows] = await db.query(sql, params);

    res.json(rows);

  } catch (error) {
    console.error("GET PRESCRIPTIONS ERROR:", error);

    res.status(500).json({
      message: "Failed to fetch prescriptions"
    });
  }
});

// =====================================
// ADD PRESCRIPTION
// =====================================
router.post("/", verifyToken, async (req, res) => {
  try {
    if (!["admin", "doctor"].includes(req.user.role)) {
      return res.status(403).json({
        message: "Only admin or doctor can add prescriptions"
      });
    }

    const {
      patient_id,
      doctor_id,
      medicine_name,
      dosage,
      frequency,
      duration,
      instructions
    } = req.body;

    const patientId = Number(patient_id);
    const doctorId = Number(doctor_id);

    if (
      !Number.isInteger(patientId) || patientId <= 0 ||
      !Number.isInteger(doctorId) || doctorId <= 0 ||
      !medicine_name?.trim() ||
      !dosage?.trim() ||
      !frequency?.trim() ||
      !duration?.trim()
    ) {
      return res.status(400).json({
        message: "Please fill all required fields correctly"
      });
    }

    // VERIFY PATIENT
    const [patients] = await db.query(
      "SELECT id FROM patients WHERE id = ?",
      [patientId]
    );

    if (patients.length === 0) {
      return res.status(404).json({
        message: "Patient not found"
      });
    }

    // VERIFY DOCTOR
    const [doctors] = await db.query(`
      SELECT doctor_id, user_id
       FROM doctors
       WHERE doctor_id = ?`,
      [doctorId]
    );

    if (doctors.length === 0) {
      return res.status(404).json({
        message: "Doctor not found"
      });
    }

    // DOCTOR CAN ONLY USE OWN ACCOUNT
    if (
      req.user.role === "doctor" &&
      String(doctors[0].user_id) !== String(req.user.id)
    ) {
      return res.status(403).json({
        message: "You can only prescribe under your own account"
      });
    }

    const [result] = await db.query(`
      INSERT INTO prescriptions
      (
        patient_id,
        doctor_id,
        medicine_name,
        dosage,
        frequency,
        duration,
        instructions
      )
      VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        patientId,
        doctorId,
        medicine_name.trim(),
        dosage.trim(),
        frequency.trim(),
        duration.trim(),
        instructions?.trim() || ""
      ]
    );
    res.status(201).json({
      message: "Prescription added successfully",
      id: result.insertId
    });

  } catch (error) {
    console.error("ADD PRESCRIPTION ERROR:", error);

    res.status(500).json({
      message: "Failed to add prescription"
    });
  }
});

// =====================================
// UPDATE PRESCRIPTION - ADMIN ONLY
// =====================================
router.put("/:id", verifyToken, async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({
        message: "Only admin can update prescriptions"
      });
    }

    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        message: "Invalid prescription ID"
      });
    }

    const {
      patient_id,
      doctor_id,
      medicine_name,
      dosage,
      frequency,
      duration,
      instructions
    } = req.body;

    const patientId = Number(patient_id);
    const doctorId = Number(doctor_id);

    if (
      !Number.isInteger(patientId) || patientId <= 0 ||
      !Number.isInteger(doctorId) || doctorId <= 0 ||
      !medicine_name?.trim() ||
      !dosage?.trim() ||
      !frequency?.trim() ||
      !duration?.trim()
    ) {
      return res.status(400).json({
        message: "Please fill all required fields correctly"
      });
    }

    // CHECK PRESCRIPTION
    const [existing] = await db.query(
      "SELECT prescriptions_id FROM prescriptions WHERE prescriptions_id = ?",
      [id]
    );

    if (existing.length === 0) {
      return res.status(404).json({
        message: "Prescription not found"
      });
    }

    // VERIFY PATIENT
    const [patients] = await db.query(
      "SELECT id FROM patients WHERE id = ?",
      [patientId]
    );

    if (patients.length === 0) {
      return res.status(404).json({
        message: "Patient not found"
      });
    }

    // VERIFY DOCTOR
    const [doctors] = await db.query(
      "SELECT doctor_id FROM doctors WHERE doctor_id = ?",
      [doctorId]
    );

    if (doctors.length === 0) {
      return res.status(404).json({
        message: "Doctor not found"
      });
    }

    await db.query(`
      UPDATE prescriptions SET
        patient_id = ?,
        doctor_id = ?,
        medicine_name = ?,
        dosage = ?,
        frequency = ?,
        duration = ?,
        instructions = ?
       WHERE prescriptions_id = ?`,
      [
        patientId,
        doctorId,
        medicine_name.trim(),
        dosage.trim(),
        frequency.trim(),
        duration.trim(),
        instructions?.trim() || "",
        id
      ]
    );

    res.json({
      message: "Prescription updated successfully"
    });

  } catch (error) {
    console.error("UPDATE PRESCRIPTION ERROR:", error);

    res.status(500).json({
      message: "Failed to update prescription"
    });
  }
});

// =====================================
// DELETE PRESCRIPTION - ADMIN ONLY
// =====================================
router.delete("/:id", verifyToken, async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({
        message: "Only admin can delete prescriptions"
      });
    }

    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        message: "Invalid prescription ID"
      });
    }

    const [result] = await db.query(
      "DELETE FROM prescriptions WHERE prescriptions_id = ?",
      [id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Prescription not found"
      });
    }

    res.json({
      message: "Prescription deleted successfully"
    });

  } catch (error) {
    console.error("DELETE PRESCRIPTION ERROR:", error);

    res.status(500).json({
      message: "Failed to delete prescription"
    });
  }
});

export default router;