import express from "express";
import db from "../config/db.js";
import { verifyToken } from "../middleware/auth.js";

const router = express.Router();

// GET ALL PRESCRIPTIONS
router.get("/", verifyToken, async (req, res) => {
  try {
    console.log("GET PRESCRIPTIONS ROUTE RUNNING");

    let sql;
    let params = [];

    if (req.user.role === "admin") {
      sql = `
        SELECT *
        FROM prescriptions
        ORDER BY prescriptions_id ASC
      `;

    } else if (req.user.role === "patient") {
      sql = `
        SELECT pr.*
        FROM prescriptions pr
        INNER JOIN patients p
          ON pr.patient_id = p.id
        WHERE p.user_id = ?
        ORDER BY pr.prescriptions_id ASC
      `;
      params = [req.user.id];

    } else {
      return res.status(403).json({
        message: "Access denied"
      });
    }

    const [rows] = await db.query(sql, params);

    res.status(200).json(rows);

  } catch (error) {
    console.error("GET ERROR:", error);

    res.status(500).json({
      message: "Failed to fetch prescriptions",
      error: error.message
    });
  }
});
// ADD NEW PRESCRIPTION
router.post("/", verifyToken, async (req, res) => {
  try {
    // ADMIN ONLY
    if (req.user.role !== "admin") {
      return res.status(403).json({
        message: "Only admin can add prescriptions"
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

    // VALIDATION
    if (
      !patient_id ||
      !doctor_id ||
      !medicine_name ||
      !dosage ||
      !frequency ||
      !duration
    ) {
      return res.status(400).json({
        message: "Please fill all required fields"
      });
    }

    // CHECK PATIENT
    const [patient] = await db.query(
      "SELECT id FROM patients WHERE id = ?",
      [patient_id]
    );

    if (patient.length === 0) {
      return res.status(404).json({
        message: "Patient not found"
      });
    }

    // CHECK DOCTOR
    const [doctor] = await db.query(
      "SELECT doctor_id FROM doctors WHERE doctor_id = ?",
      [doctor_id]
    );

    if (doctor.length === 0) {
      return res.status(404).json({
        message: "Doctor not found"
      });
    }

    // INSERT PRESCRIPTION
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
        patient_id,
        doctor_id,
        medicine_name,
        dosage,
        frequency,
        duration,
        instructions || ""
      ]
    );

    res.status(201).json({
      message: "Prescription added successfully",
      id: result.insertId
    });

  } catch (error) {
    console.error("POST PRESCRIPTION ERROR:", error);

    res.status(500).json({
      message: "Failed to add prescription",
      error: error.message
    });
  }
});
router.put("/:id", verifyToken, async (req, res) => {
  try {
    // ADMIN ONLY
    if (req.user.role !== "admin") {
      return res.status(403).json({
        message: "Only admin can update prescriptions"
      });
    }

    const { id } = req.params;

    const {
      patient_id,
      doctor_id,
      medicine_name,
      dosage,
      frequency,
      duration,
      instructions
    } = req.body;

    if (
      !patient_id ||
      !doctor_id ||
      !medicine_name ||
      !dosage ||
      !frequency ||
      !duration
    ) {
      return res.status(400).json({
        message: "Please fill all required fields"
      });
    }

    // CHECK PATIENT
    const [patient] = await db.query(
      "SELECT id FROM patients WHERE id = ?",
      [patient_id]
    );

    if (patient.length === 0) {
      return res.status(404).json({
        message: "Patient not found"
      });
    }

    // CHECK DOCTOR
    const [doctor] = await db.query(
      "SELECT doctor_id FROM doctors WHERE doctor_id = ?",
      [doctor_id]
    );

    if (doctor.length === 0) {
      return res.status(404).json({
        message: "Doctor not found"
      });
    }

    const [result] = await db.query(`
      UPDATE prescriptions
       SET patient_id = ?,
           doctor_id = ?,
           medicine_name = ?,
           dosage = ?,
           frequency = ?,
           duration = ?,
           instructions = ?
       WHERE prescriptions_id = ?`,
      [
        patient_id,
        doctor_id,
        medicine_name,
        dosage,
        frequency,
        duration,
        instructions || "",
        id
      ]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Prescription not found"
      });
    }

    res.json({
      message: "Prescription updated successfully"
    });

  } catch (error) {
    console.error("UPDATE PRESCRIPTION ERROR:", error);

    res.status(500).json({
      message: "Failed to update prescription",
      error: error.message
    });
  }
});
// DELETE PRESCRIPTION
router.delete("/:id", verifyToken, async (req, res) => {
  try {
    // ADMIN ONLY
    if (req.user.role !== "admin") {
      return res.status(403).json({
        message: "Only admin can delete prescriptions"
      });
    }

    const { id } = req.params;

    const [result] = await db.query(
      "DELETE FROM prescriptions WHERE prescriptions_id = ?",
      [id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Prescription not found"
      });
    }

    res.status(200).json({
      message: "Prescription deleted successfully"
    });

  } catch (error) {
    console.error("DELETE PRESCRIPTION ERROR:", error);

    res.status(500).json({
      message: "Failed to delete prescription",
      error: error.message
    });
  }
});
export default router;