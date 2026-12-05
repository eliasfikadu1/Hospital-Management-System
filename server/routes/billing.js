import express from "express";
import db from "../config/db.js";

const router = express.Router();

// GET ALL BILLS
router.get("/", async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT
        bills.*,
        patients.full_name AS patient_name
      FROM bills
      LEFT JOIN patients
      ON bills.patient_id = patients.id
      ORDER BY bills.id ASC
    `);

    res.json(rows);

  } catch (error) {
    console.error("Get Bills Error:", error);
    res.status(500).json({ message: error.message });
  }
});

// CREATE BILL
router.post("/", async (req, res) => {
  try {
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

    const doctorFee = Number(doctor_fee || 0);
    const laboratoryFee = Number(laboratory_fee || 0);
    const medicineFee = Number(medicine_fee || 0);
    const otherCharges = Number(other_charges || 0);

    const total =
      doctorFee +
      laboratoryFee +
      medicineFee +
      otherCharges;

    const sql = `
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
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `;

    const [result] = await db.query(sql, [
      patient_id,
      doctorFee,
      laboratoryFee,
      medicineFee,
      otherCharges,
      total,
      payment_method || "Cash"
    ]);

    res.status(201).json({
      message: "Bill created successfully",
      billId: result.insertId,
      total_amount: total
    });

  } catch (error) {
    console.error("Create Bill Error:", error);
    res.status(500).json({ message: error.message });
  }
});

// UPDATE PAYMENT STATUS
router.put("/:id", async (req, res) => {
  try {
    const { payment_status } = req.body;

    await db.query(
      "UPDATE bills SET payment_status = ? WHERE id = ?",
      [payment_status, req.params.id]
    );

    res.json({
      message: "Payment status updated"
    });

  } catch (error) {
    console.error("Update Bill Error:", error);
    res.status(500).json({ message: error.message });
  }
});

// DELETE BILL
router.delete("/:id", async (req, res) => {
  try {
    await db.query(
      "DELETE FROM bills WHERE id = ?",
      [req.params.id]
    );

    res.json({
      message: "Bill deleted successfully"
    });

  } catch (error) {
    console.error("Delete Bill Error:", error);
    res.status(500).json({ message: error.message });
  }
});

export default router;