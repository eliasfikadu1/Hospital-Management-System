import express from "express";
import db from "../config/db.js";

const router = express.Router();

// GET ALL LABORATORY TESTS
router.get("/", async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT
        laboratory_tests.*,
        patients.full_name AS patient_name
      FROM laboratory_tests
      JOIN patients
        ON laboratory_tests.patient_id = patients.id
      ORDER BY laboratory_tests.id ASC
    `);

    res.json(rows);

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
});

// ADD LABORATORY TEST
router.post("/", async (req, res) => {
  try {
    const {
      patient_id,
      test_name,
      test_result,
      test_status
    } = req.body;

    const [result] = await db.query(`
      INSERT INTO laboratory_tests
       (patient_id, test_name, test_result, test_status)
       VALUES (?, ?, ?, ?)`,
      [
        patient_id,
        test_name,
        test_result ?? null,
        test_status ?? "Pending"
      ]
    );

    res.status(201).json({
      message: "Laboratory test added successfully",
      id: result.insertId
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
});

// UPDATE LABORATORY TEST
router.put("/:id", async (req, res) => {
  try {
    const { test_result, test_status } = req.body;

    const [result] = await db.query(`
      UPDATE laboratory_tests
       SET test_result = ?, test_status = ?
       WHERE id = ?,
      [test_result ?? null, test_status ?? "Pending", req.params.id]
    `);

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Laboratory test not found"
      });
    }

    res.json({
      message: "Laboratory test updated successfully"
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
});

// DELETE LABORATORY TEST
router.delete("/:id", async (req, res) => {
  try {
    const [result] = await db.query(
      "DELETE FROM laboratory_tests WHERE id = ?",
      [req.params.id]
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
    res.status(500).json({
      message: error.message
    });
  }
});

export default router;