import express from "express";
import db from "../config/db.js";
import { verifyToken } from "../middleware/auth.js";

const router = express.Router();

// =====================================
// GET APPOINTMENTS
// ADMIN: ALL APPOINTMENTS
// PATIENT: OWN APPOINTMENTS
// DOCTOR: OWN APPOINTMENTS
// =====================================

router.get("/", verifyToken, async (req, res) => {
  try {
    let sql;
    let params = [];

    if (req.user.role === "admin") {
      sql = `
        SELECT
          a.*,
          p.full_name AS patient_name,
          d.full_name AS doctor_name
        FROM appointments a
        LEFT JOIN patients p ON a.patient_id = p.id
        LEFT JOIN doctors d ON a.doctor_id = d.id
        ORDER BY a.id ASC
      `;

    } else if (req.user.role === "patient") {
      sql = `
        SELECT
          a.*,
          p.full_name AS patient_name,
          d.full_name AS doctor_name
        FROM appointments a
        INNER JOIN patients p ON a.patient_id = p.id
        LEFT JOIN doctors d ON a.doctor_id = d.id
        WHERE p.user_id = ?
        ORDER BY a.id ASC
      `;

      params = [req.user.id];

    } else if (req.user.role === "doctor") {
      sql = `
        SELECT
          a.*,
          p.full_name AS patient_name,
          d.full_name AS doctor_name
        FROM appointments a
        INNER JOIN doctors d ON a.doctor_id = d.id
        LEFT JOIN patients p ON a.patient_id = p.id
        WHERE d.user_id = ?
        ORDER BY a.id ASC
      `;

      params = [req.user.id];

    } else {
      return res.status(403).json({
        message: "Access denied"
      });
    }

    const [results] = await db.query(sql, params);

    res.json(results);

  } catch (error) {
    console.error("Get Appointments Error:", error);

    res.status(500).json({
      message: "Failed to fetch appointments"
    });
  }
});

// =====================================
// ADD APPOINTMENT - ADMIN ONLY
// =====================================

router.post("/", verifyToken, async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({
        message: "Only admin can create appointments"
      });
    }

    const {
      patient_id,
      doctor_id,
      appointment_date,
      appointment_time,
      reason,
      status
    } = req.body;

    if (
      !patient_id ||
      !doctor_id ||
      !appointment_date ||
      !appointment_time
    ) {
      return res.status(400).json({
        message: "Patient, doctor, date and time are required"
      });
    }

    const [patient] = await db.query(
      "SELECT id FROM patients WHERE id = ?",
      [patient_id]
    );

    if (patient.length === 0) {
      return res.status(404).json({
        message: "Patient not found"
      });
    }

    const [doctor] = await db.query(
      "SELECT id FROM doctors WHERE id = ?",
      [doctor_id]
    );

    if (doctor.length === 0) {
      return res.status(404).json({
        message: "Doctor not found"
      });
    }

    const [result] = await db.query(`
      INSERT INTO appointments
      (
        patient_id,
        doctor_id,
        appointment_date,
        appointment_time,
        reason,
        status
      )
      VALUES (?, ?, ?, ?, ?, ?)
    `, [
      patient_id,
      doctor_id,
      appointment_date,
      appointment_time,
      reason || "",
      status || "Pending"
    ]);

    res.status(201).json({
      message: "Appointment booked successfully",
      id: result.insertId
    });

  } catch (error) {
    console.error("Create Appointment Error:", error);

    res.status(500).json({
      message: "Failed to create appointment"
    });
  }
});

// =====================================
// UPDATE APPOINTMENT - ADMIN ONLY
// =====================================

router.put("/:id", verifyToken, async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({
        message: "Only admin can update appointments"
      });
    }
    const {
      patient_id,
      doctor_id,
      appointment_date,
      appointment_time,
      reason,
      status
    } = req.body;

    if (
      !patient_id ||
      !doctor_id ||
      !appointment_date ||
      !appointment_time
    ) {
      return res.status(400).json({
        message: "Patient, doctor, date and time are required"
      });
    }

    const [patient] = await db.query(
      "SELECT id FROM patients WHERE id = ?",
      [patient_id]
    );

    if (patient.length === 0) {
      return res.status(404).json({
        message: "Patient not found"
      });
    }

    const [doctor] = await db.query(
      "SELECT id FROM doctors WHERE id = ?",
      [doctor_id]
    );

    if (doctor.length === 0) {
      return res.status(404).json({
        message: "Doctor not found"
      });
    }

    const [result] = await db.query(`
      UPDATE appointments SET
        patient_id = ?,
        doctor_id = ?,
        appointment_date = ?,
        appointment_time = ?,
        reason = ?,
        status = ?
      WHERE id = ?
    `, [
      patient_id,
      doctor_id,
      appointment_date,
      appointment_time,
      reason || "",
      status || "Pending",
      req.params.id
    ]);

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Appointment not found"
      });
    }

    res.json({
      message: "Appointment updated successfully"
    });

  } catch (error) {
    console.error("Update Appointment Error:", error);

    res.status(500).json({
      message: "Failed to update appointment"
    });
  }
});

// =====================================
// DELETE APPOINTMENT - ADMIN ONLY
// =====================================

router.delete("/:id", verifyToken, async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({
        message: "Only admin can delete appointments"
      });
    }

    const [result] = await db.query(
      "DELETE FROM appointments WHERE id = ?",
      [req.params.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Appointment not found"
      });
    }

    res.json({
      message: "Appointment deleted successfully"
    });

  } catch (error) {
    console.error("Delete Appointment Error:", error);

    res.status(500).json({
      message: "Failed to delete appointment"
    });
  }
});

export default router;