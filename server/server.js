import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import apiRoutes from "./routes/api.js";
import appointmentsRoutes from "./routes/appointments.js";
import medicalRecordsRoutes from "./routes/medicalRecords.js";
import prescriptionsRoutes from "./routes/prescriptions.js";
import laboratoryRoutes from "./routes/laboratory.js";
import billingRoutes from "./routes/billing.js";
import reportsRoutes from "./routes/reports.js";
import authRoutes from "./routes/auth.js";
import nursesRouter from "./routes/nurses.js";
import patientsRoutes from "./routes/patients.js";
import doctorsRouter from "./routes/doctors.js";

import { verifyToken } from "./middleware/auth.js";

dotenv.config();

const app = express();

// =====================================
// MIDDLEWARE
// =====================================

app.use(cors({
  origin: [
    "http://localhost:5173",
    "https://hospital-management-system-six-sage.vercel.app"
  ]
}));

app.use(express.json());

// =====================================
// API ROUTES
// =====================================

app.use("/api/auth", authRoutes);
app.use("/api/appointments", appointmentsRoutes);
app.use("/api/medical-records", medicalRecordsRoutes);
app.use("/api/prescriptions", prescriptionsRoutes);
app.use("/api/laboratory", laboratoryRoutes);
app.use("/api/billing", billingRoutes);
app.use("/api/reports", reportsRoutes);
app.use("/api/nurses", nursesRouter);
app.use("/api/patients", patientsRoutes);
app.use("/api/doctors", doctorsRouter);

// =====================================
// HOME ROUTE
// =====================================

app.get("/", (req, res) => {
  res.send("Hospital Management Backend is Running!");
});

// =====================================
// DASHBOARD STATISTICS
// =====================================

app.get("/api/dashboard", verifyToken, async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({
        message: "Access denied. Admin only."
      });
    }

    const [rows] = await import("./config/db.js").then(
      (module) => module.default.query(`
        SELECT
          (SELECT COUNT(*) FROM patients) AS totalPatients,
          (SELECT COUNT(*) FROM doctors) AS totalDoctors,
          (SELECT COUNT(*) FROM nurses) AS totalNurses,
          (SELECT COUNT(*) FROM appointments) AS totalAppointments
      `)
    );

    res.json(rows[0]);

  } catch (error) {
    console.error("Dashboard Error:", error);

    res.status(500).json({
      message: "Failed to fetch dashboard statistics"
    });
  }
});

// =====================================
// API TEST ROUTE
// =====================================

app.use("/api", apiRoutes);

// =====================================
// SERVER
// =====================================

const PORT = process.env.PORT || 5000;

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on port ${PORT}`);
});