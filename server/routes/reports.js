import express from "express";
import db from "../config/db.js";
import { verifyToken } from "../middleware/auth.js";

const router = express.Router();

// REPORTS - ADMIN ONLY
router.get("/", verifyToken, async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({
        message: "Access denied. Admin only."
      });
    }

    const [patients] = await db.query(
      "SELECT COUNT(*) AS total FROM patients"
    );

    const [doctors] = await db.query(
      "SELECT COUNT(*) AS total FROM doctors"
    );

    const [nurses] = await db.query(
      "SELECT COUNT(*) AS total FROM nurses"
    );

    const [appointments] = await db.query(
      "SELECT COUNT(*) AS total FROM appointments"
    );

    const [bills] = await db.query(`
      SELECT
        COUNT(*) AS total_bills,
        COALESCE(SUM(total_amount), 0) AS total_revenue,
        COALESCE(SUM(
          CASE WHEN payment_status = 'Paid'
          THEN total_amount ELSE 0 END
        ), 0) AS paid_amount,
        COALESCE(SUM(
          CASE WHEN payment_status = 'Pending'
          THEN total_amount ELSE 0 END
        ), 0) AS pending_amount
      FROM bills
    `);

    res.json({
      totalPatients: patients[0].total,
      totalDoctors: doctors[0].total,
      totalNurses: nurses[0].total,
      totalAppointments: appointments[0].total,
      totalBills: bills[0].total_bills,
      totalRevenue: bills[0].total_revenue,
      paidAmount: bills[0].paid_amount,
      pendingAmount: bills[0].pending_amount
    });

  } catch (error) {
    console.error("Reports Error:", error);

    res.status(500).json({
      message: "Failed to fetch reports"
    });
  }
});

export default router;