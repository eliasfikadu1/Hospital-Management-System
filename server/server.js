import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import db from "./config/db.js";
import apiRoutes from "./routes/api.js";
import medicalRecordsRoutes from "./routes/medicalRecords.js";
import prescriptionsRoutes from "./routes/prescriptions.js";
import laboratoryRoutes from "./routes/laboratory.js";
import billingRoutes from "./routes/billing.js";
import reportsRoutes from "./routes/reports.js";
import authRoutes from "./routes/auth.js";
import nursesRouter from "./routes/nurses.js";
import { verifyToken } from "./middleware/auth.js";
import patientsRoutes from "./routes/patients.js";

dotenv.config();

const app = express();

app.use(cors({
  origin: [
    "http://localhost:5173",
    "https://hospital-management-system-six-sage.vercel.app"
  ]
}));
app.use(express.json());
app.use("/api/medical-records", medicalRecordsRoutes);
app.use("/api/prescriptions", prescriptionsRoutes);
app.use("/api/laboratory", laboratoryRoutes);
app.use("/api/billing", billingRoutes);
app.use("/api/reports", reportsRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/nurses", nursesRouter);
app.use("/api/patients", patientsRoutes);

// Home route
app.get("/", (req, res) => {
  res.send("Hospital Management Backend is Running!");
});

// API test route
app.use("/api", apiRoutes);

// ===============================
// DOCTOR MANAGEMENT API
// ===============================

// GET ALL DOCTORS - LOGIN REQUIRED
app.get("/api/doctors", verifyToken, async (req, res) => {
  try {
    const [results] = await db.query(
      "SELECT * FROM doctors ORDER BY id DESC"
    );

    res.json(results);
  } catch (err) {
    console.error(err);
    res.status(500).json({
      message: "Failed to fetch doctors"
    });
  }
});

// SEARCH DOCTORS - LOGIN REQUIRED
app.get("/api/doctors/search", verifyToken, async (req, res) => {
  try {
    const search = `%${req.query.q || ""}%`;

    const [results] = await db.query(`
      SELECT * FROM doctors
       WHERE full_name LIKE ?
       OR specialization LIKE ?
       OR department LIKE ?
       OR phone LIKE ?
       ORDER BY id ASC,
      [search, search, search, search]
    `);

    res.json(results);
  } catch (err) {
    console.error(err);
    res.status(500).json({
      message: "Doctor search failed"
    });
  }
});

// REGISTER DOCTOR - ADMIN ONLY
app.post("/api/doctors", verifyToken, async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({
        message: "Only admin can register doctors"
      });
    }

    const {
      full_name,
      gender,
      specialization,
      department,
      phone,
      email,
      address
    } = req.body;

    if (!full_name || !specialization) {
      return res.status(400).json({
        message: "Doctor name and specialization are required"
      });
    }

    const [result] = await db.query(`
      INSERT INTO doctors
       (full_name, gender, specialization, department, phone, email, address)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        full_name,
        gender ?? null,
        specialization,
        department ?? null,
        phone ?? null,
        email ?? null,
        address ?? null
      ]
    );

    res.status(201).json({
      message: "Doctor registered successfully",
      doctorId: result.insertId
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      message: "Doctor registration failed"
    });
  }
});

// UPDATE DOCTOR - ADMIN ONLY
app.put("/api/doctors/:id", verifyToken, async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({
        message: "Only admin can update doctors"
      });
    }

    const {
      full_name,
      gender,
      specialization,
      department,
      phone,
      email,
      address
    } = req.body;

    if (!full_name || !specialization) {
      return res.status(400).json({
        message: "Doctor name and specialization are required"
      });
    }

    const [result] = await db.query(`
      UPDATE doctors SET
       full_name = ?,
       gender = ?,
       specialization = ?,
       department = ?,
       phone = ?,
       email = ?,
       address = ?
       WHERE id = ?`,
      [
        full_name,
        gender ?? null,
        specialization,
        department ?? null,
        phone ?? null,
        email ?? null,
        address ?? null,
        req.params.id
      ]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Doctor not found"
      });
    }

    res.json({
      message: "Doctor updated successfully"
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      message: "Doctor update failed"
    });
  }
});

// DELETE DOCTOR - ADMIN ONLY
app.delete("/api/doctors/:id", verifyToken, async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({
        message: "Only admin can delete doctors"
      });
    }

    const [result] = await db.query(
      "DELETE FROM doctors WHERE id = ?",
      [req.params.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Doctor not found"
      });
    }

    res.json({
      message: "Doctor deleted successfully"
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      message: "Doctor deletion failed"
    });
  }
});
// GET ALL APPOINTMENTS
app.get("/api/appointments", verifyToken, async (req, res) => {
  try {
    let sql;
    let params = [];

    if (req.user.role === "admin") {
      sql = `
        SELECT a.*,
          p.full_name AS patient_name,
          d.full_name AS doctor_name
        FROM appointments a
        LEFT JOIN patients p ON a.patient_id = p.id
        LEFT JOIN doctors d ON a.doctor_id = d.id
        ORDER BY a.id ASC
      `;
    } else if (req.user.role === "patient") {
      sql = `
        SELECT a.*,
          p.full_name AS patient_name,
          d.full_name AS doctor_name
        FROM appointments a
        INNER JOIN patients p ON a.patient_id = p.id
        LEFT JOIN doctors d ON a.doctor_id = d.id
        WHERE p.user_id = ?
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

  } catch (err) {
    console.error("Appointments fetch error:", err);
    res.status(500).json({
      message: "Failed to fetch appointments"
    });
  }
});
// GET ALL APPOINTMENTS
app.get("/api/appointments", async (req, res) => {
  try{
  const sql = `
    SELECT a.*,
      p.full_name AS patient_name,
      d.full_name AS doctor_name
    FROM appointments a
    LEFT JOIN patients p ON a.patient_id = p.id
    LEFT JOIN doctors d ON a.doctor_id = d.id
    ORDER BY a.id ASC
  `;
const [results] = await db.query(sql);
    res.json(results);

  } catch (err) {
    res.status(500).json({
      message: "Failed to fetch appointments",
      error: err.message
    });
  }
});

// ADD APPOINTMENT
app.post("/api/appointments", verifyToken, async (req, res) => {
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

    if (!patient_id || !doctor_id || !appointment_date || !appointment_time) {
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
      (patient_id, doctor_id, appointment_date,
       appointment_time, reason, status)
      VALUES (?, ?, ?, ?, ?, ?)`,
      [
        patient_id,
        doctor_id,
        appointment_date,
        appointment_time,
        reason || "",
        status || "Pending"
      ]
    );

    res.status(201).json({
      message: "Appointment booked successfully",
      id: result.insertId
    });

  } catch (err) {
    console.error("Create appointment error:", err);
    res.status(500).json({
      message: "Failed to create appointment"
    });
  }
});

// UPDATE APPOINTMENT
app.put("/api/appointments/:id", verifyToken, async (req, res) => {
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

    if (!patient_id || !doctor_id || !appointment_date || !appointment_time) {
      return res.status(400).json({
        message: "Patient, doctor, date and time are required"
      });
    }

    const [patient] = await db.query(
      "SELECT id FROM patients WHERE id = ?",
      [patient_id]
    );

    if (patient.length === 0) {
      return res.status(404).json({ message: "Patient not found" });
    }

    const [doctor] = await db.query(
      "SELECT id FROM doctors WHERE id = ?",
      [doctor_id]
    );

    if (doctor.length === 0) {
      return res.status(404).json({ message: "Doctor not found" });
    }

    const [result] = await db.query(`
      UPDATE appointments SET
        patient_id = ?,
        doctor_id = ?,
        appointment_date = ?,
        appointment_time = ?,
        reason = ?,
        status = ?
       WHERE id = ?`,
      [
        patient_id,
        doctor_id,
        appointment_date,
        appointment_time,
        reason || "",
        status || "Pending",
        req.params.id
      ]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Appointment not found"
      });
    }

    res.json({ message: "Appointment updated successfully" });

  } catch (err) {
    console.error("Update appointment error:", err);
    res.status(500).json({
      message: "Failed to update appointment"
    });
  }
});

// DELETE APPOINTMENT
app.delete("/api/appointments/:id", verifyToken, async (req, res) => {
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

  } catch (err) {
    console.error("Delete appointment error:", err);
    res.status(500).json({
      message: "Failed to delete appointment"
    });
  }
});
// DASHBOARD STATISTICS
app.get("/api/dashboard", verifyToken, async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({
        message: "Access denied. Admin only."
      });
    }

    const [rows] = await db.query(`
      SELECT
        (SELECT COUNT(*) FROM patients) AS totalPatients,
        (SELECT COUNT(*) FROM doctors) AS totalDoctors,
        (SELECT COUNT(*) FROM nurses) AS totalNurses,
        (SELECT COUNT(*) FROM appointments) AS totalAppointments
    `);

    res.json(rows[0]);

  } catch (err) {
    console.error("Dashboard Error:", err);

    res.status(500).json({
      message: "Failed to fetch dashboard statistics"
    });
  }
});
const PORT = process.env.PORT || 5000;

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on port ${PORT}`);
});