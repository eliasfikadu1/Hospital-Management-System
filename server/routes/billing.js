import express from "express";
import db from "../config/db.js";
import { verifyToken } from "../middleware/auth.js";

const router = express.Router();

// GET BILLS
router.get("/", verifyToken, async (req, res) => {
  try {
    let sql;
    let params = [];

    if (req.user.role === "admin") {
      sql = `
        SELECT
          b.*,
          p.full_name AS patient_name
        FROM bills b
        LEFT JOIN patients p ON b.patient_id = p.id
        ORDER BY b.id ASC
      `;
    } else if (req.user.role === "patient") {
      sql = `
        SELECT
          b.*,
          p.full_name AS patient_name
        FROM bills b
        INNER JOIN patients p ON b.patient_id = p.id
        WHERE p.user_id = ?
        ORDER BY b.id ASC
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
    console.error("Get Bills Error:", error);
    res.status(500).json({
      message: "Failed to fetch bills"
    });
  }
});

// CREATE BILL - ADMIN ONLY
router.post("/", verifyToken, async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({
        message: "Only admin can create bills"
      });
    }

    const {
      patient_id,
      doctor_fee,
      laboratory_fee,
      medicine_fee,
      other_charges,
      payment_method
    } = req.body;

    if (!patient_id) {
      return res.status(400).json({
        message: "Patient ID is required"
      });
    }

    const fees = [
      doctor_fee ?? 0,
      laboratory_fee ?? 0,
      medicine_fee ?? 0,
      other_charges ?? 0
    ].map(Number);

    if (fees.some(fee => !Number.isFinite(fee) || fee < 0)) {
      return res.status(400).json({
        message: "All fees must be valid non-negative numbers"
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

    const [
      doctorFee,
      laboratoryFee,
      medicineFee,
      otherCharges
    ] = fees;

    const total =
      doctorFee +
      laboratoryFee +
      medicineFee +
      otherCharges;

    const [result] = await db.query(`
      INSERT INTO bills
       (
         patient_id,
         doctor_fee,
         laboratory_fee,
         medicine_fee,
         other_charges,
         total_amount,
         payment_method
       )
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        patient_id,
        doctorFee,
        laboratoryFee,
        medicineFee,
        otherCharges,
        total,
        payment_method || "Cash"
      ]
    );

    res.status(201).json({
      message: "Bill created successfully",
      billId: result.insertId,
      total_amount: total
    });

  } catch (error) {
    console.error("Create Bill Error:", error);
    res.status(500).json({
      message: "Failed to create bill"
    });
  }
});

// UPDATE PAYMENT STATUS - ADMIN ONLY
router.put("/:id", verifyToken, async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({
        message: "Only admin can update payment status"
      });
    }

    const { payment_status } = req.body;

    if (!payment_status) {
      return res.status(400).json({
        message: "Payment status is required"
      });
    }

    const [result] = await db.query(
      "UPDATE bills SET payment_status = ? WHERE id = ?",
      [payment_status, req.params.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Bill not found"
      });
    }

    res.json({
      message: "Payment status updated successfully"
    });

  } catch (error) {
    console.error("Update Bill Error:", error);
    res.status(500).json({
      message: "Failed to update payment status"
    });
  }
});
// DELETE BILL - ADMIN ONLY
router.delete("/:id", verifyToken, async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({
        message: "Only admin can delete bills"
      });
    }

    const [result] = await db.query(
      "DELETE FROM bills WHERE id = ?",
      [req.params.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Bill not found"
      });
    }

    res.json({
      message: "Bill deleted successfully"
    });

  } catch (error) {
    console.error("Delete Bill Error:", error);
    res.status(500).json({
      message: "Failed to delete bill"
    });
  }
});

export default router;