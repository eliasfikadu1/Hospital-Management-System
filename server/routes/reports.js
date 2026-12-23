import express from "express";
import db from "../config/db.js";
import { verifyToken } from "../middleware/auth.js";

const router = express.Router();

// =====================================
// REPORTS - ADMIN ONLY
// =====================================

router.get("/", verifyToken, async (req, res) => {
  try {
    // Check admin permission
    if (req.user.role !== "admin") {
      return res.status(403).json({
        message: "Access denied. Admin only.",
      });
    }

    // Fetch all report data
    const [
      [patients],
      [doctors],
      [nurses],
      [appointments],
      [bills],
    ] = await Promise.all([
      db.query("SELECT COUNT(*) AS total FROM patients"),

      db.query("SELECT COUNT(*) AS total FROM doctors"),

      db.query("SELECT COUNT(*) AS total FROM nurses"),

      db.query("SELECT COUNT(*) AS total FROM appointments"),

      db.query(`
        SELECT
          COUNT(*) AS total_bills,
          COALESCE(SUM(total_amount), 0) AS total_revenue,

          COALESCE(
            SUM(
              CASE
                WHEN payment_status = 'Paid'
                THEN total_amount
                ELSE 0
              END
            ), 0
          ) AS paid_amount,

          COALESCE(
            SUM(
              CASE
                WHEN payment_status = 'Pending'
                THEN total_amount
                ELSE 0
              END
            ), 0
          ) AS pending_amount

        FROM bills
      `),
    ]);

    // Send report data
    res.status(200).json({
      totalPatients: Number(patients.total),
      totalDoctors: Number(doctors.total),
      totalNurses: Number(nurses.total),
      totalAppointments: Number(appointments.total),
      totalBills: Number(bills.total_bills),
      totalRevenue: Number(bills.total_revenue),
      paidAmount: Number(bills.paid_amount),
      pendingAmount: Number(bills.pending_amount),
    });

  } catch (error) {
    console.error("Reports Error:", error);

    res.status(500).json({
      message: "Failed to fetch reports",
    });
  }
});

export default router;