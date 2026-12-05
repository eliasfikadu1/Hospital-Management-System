import express from "express";
import db from "../config/db.js";

const router = express.Router();

// GET ALL PRESCRIPTIONS
router.get("/", async (req, res) => {
  try {
    console.log("GET PRESCRIPTIONS ROUTE RUNNING");

    const [rows] = await db.query(
      "SELECT * FROM prescriptions ORDER BY prescriptions_id ASC"
    );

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
router.post("/", async (req, res) => {
  try {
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
      "SELECT patient_id FROM patients WHERE patient_id = ?",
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
    const [result] = await db.query(
      `INSERT INTO prescriptions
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

// DELETE PRESCRIPTION
router.delete("/:id", async (req, res) => {
  try {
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