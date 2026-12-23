import express from "express";
import db from "../config/db.js";
import { verifyToken } from "../middleware/auth.js";

const router = express.Router();

// =====================================
// GET LABORATORY TESTS
// =====================================
router.get("/", verifyToken, async (req, res) => {
  try {
    let sql;
    let params = [];

    if (req.user.role === "admin" || req.user.role === "nurse") {
      sql = `
        SELECT
          lt.*,
          p.full_name AS patient_name
        FROM laboratory_tests lt
        LEFT JOIN patients p ON lt.patient_id = p.id
        ORDER BY lt.id ASC
      `;

    } else if (req.user.role === "patient") {
      sql = 
        SELECT `
          lt.*,
          p.full_name AS patient_name
        FROM laboratory_tests lt
        INNER JOIN patients p ON lt.patient_id = p.id
        WHERE p.user_id = ?
        ORDER BY lt.id ASC
      `;

      params = [req.user.id];

    } else if (req.user.role === "doctor") {
      sql = `
        SELECT DISTINCT
          lt.*,
          p.full_name AS patient_name
        FROM laboratory_tests lt
        INNER JOIN patients p ON lt.patient_id = p.id
        INNER JOIN appointments a ON a.patient_id = p.id
        INNER JOIN doctors d ON d.doctor_id = a.doctor_id
        WHERE d.user_id = ?
        ORDER BY lt.id ASC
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
    console.error("LABORATORY GET ERROR:", error);

    res.status(500).json({
      message: "Failed to fetch laboratory tests"
    });
  }
});

// =====================================
// ADD LABORATORY TEST - ADMIN ONLY
// =====================================
router.post("/", verifyToken, async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({
        message: "Only admin can add laboratory tests"
      });
    }

    const {
      patient_id,
      test_name,
      test_result,
      test_status
    } = req.body;

    const patientId = Number(patient_id);

    if (
      !Number.isInteger(patientId) ||
      patientId <= 0 ||
      !test_name?.trim()
    ) {
      return res.status(400).json({
        message: "Patient ID and test name are required"
      });
    }

    const allowedStatuses = ["Pending", "Completed"];

    const status = test_status || "Pending";

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        message: "Invalid test status"
      });
    }

    const [patient] = await db.query(
      "SELECT id FROM patients WHERE id = ?",
      [patientId]
    );

    if (patient.length === 0) {
      return res.status(404).json({
        message: "Patient not found"
      });
    }

    const [result] = await db.query(`
      INSERT INTO laboratory_tests
      (
        patient_id,
        test_name,
        test_result,
        test_status
      )
      VALUES (?, ?, ?, ?)`,
      [
        patientId,
        test_name.trim(),
        test_result?.trim() || null,
        status
      ]
    );

    res.status(201).json({
      message: "Laboratory test added successfully",
      id: result.insertId
    });

  } catch (error) {
    console.error("LABORATORY POST ERROR:", error);

    res.status(500).json({
      message: "Failed to add laboratory test"
    });
  }
});

// =====================================
// UPDATE LABORATORY TEST - ADMIN ONLY
// =====================================
router.put("/:id", verifyToken, async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({
        message: "Only admin can update laboratory tests"
      });
    }

    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        message: "Invalid laboratory test ID"
      });
    }

    const { test_result, test_status } = req.body;

    const allowedStatuses = ["Pending", "Completed"];
    if (!allowedStatuses.includes(test_status)) {
      return res.status(400).json({
        message: "Invalid test status"
      });
    }

    const [result] = await db.query(`
      UPDATE laboratory_tests
       SET test_result = ?,
           test_status = ?
       WHERE id = ?`,
      [
        test_result?.trim() || null,
        test_status,
        id
      ]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Laboratory test not found"
      });
    }

    res.json({
      message: "Laboratory test updated successfully"
    });

  } catch (error) {
    console.error("LABORATORY PUT ERROR:", error);

    res.status(500).json({
      message: "Failed to update laboratory test"
    });
  }
});

// =====================================
// DELETE LABORATORY TEST - ADMIN ONLY
// =====================================
router.delete("/:id", verifyToken, async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({
        message: "Only admin can delete laboratory tests"
      });
    }

    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        message: "Invalid laboratory test ID"
      });
    }

    const [result] = await db.query(
      "DELETE FROM laboratory_tests WHERE id = ?",
      [id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Laboratory test not found"
      });
    }

    res.json({
      message: "Laboratory test deleted successfully"
    });

  } catch (error) {
    console.error("LABORATORY DELETE ERROR:", error);

    res.status(500).json({
      message: "Failed to delete laboratory test"
    });
  }
});

export default router;