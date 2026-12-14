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

// Home route
app.get("/", (req, res) => {
  res.send("Hospital Management Backend is Running!");
});

// API test route
app.use("/api", apiRoutes);

// Get all patients
app.get("/api/patients", async (req, res) => {
  try {
    const [results] = await db.query(
      "SELECT * FROM patients ORDER BY id ASC"
    );

    res.json(results);
  } catch (err) {
    res.status(500).json({
      message: "Failed to fetch patients",
      error: err.message
    });
  }
});

// Register patient
app.post("/api/patients", (req, res) => {
  const {
    full_name,
    gender,
    age,
    phone,
    address
  } = req.body;

  if (!full_name) {
    return res.status(400).json({
      message: "Patient name is required"
    });
  }

  const sql = `
    INSERT INTO patients
    (full_name, gender, age, phone, address)
    VALUES (?, ?, ?, ?, ?)
  `;

  db.query(
    sql,
    [
      full_name,
      gender ?? null,
      age ?? null,
      phone ?? null,
      address ?? null
    ],
    (err, result) => {
      if (err) {
        return res.status(500).json({
          message: "Patient registration failed",
          error: err.message
        });
      }

      res.status(201).json({
        message: "Patient registered successfully!",
        patientId: result.insertId
      });
    }
  );
});
app.put("/api/patients/:id", (req, res) => {
  const { id } = req.params;
  const { full_name, gender, age, phone, address } = req.body;

  const sql = `
    UPDATE patients
    SET full_name = ?, gender = ?, age = ?, phone = ?, address = ?
    WHERE id = ?
  `;

  db.query(
    sql,
    [full_name, gender, age, phone, address, id],
    (err, result) => {
      if (err) {
        return res.status(500).json({
          message: err.message
        });
      }

      if (result.affectedRows === 0) {
        return res.status(404).json({
          message: "Patient not found"
        });
      }

      res.json({
        message: "Patient updated successfully!"
      });
    }
  );
});

app.delete("/api/patients/:id", (req, res) => {
  const { id } = req.params;

  db.query(
    "DELETE FROM patients WHERE id = ?",
    [id],
    (err, result) => {
      if (err) {
        return res.status(500).json({
          message: err.message
        });
      }

      if (result.affectedRows === 0) {
        return res.status(404).json({
          message: "Patient not found"
        });
      }

      res.json({
        message: "Patient deleted successfully!"
      });
    }
  );
});
// Search Patient
app.get("/api/patients/search", (req, res) => {
  const search = `%${req.query.q || ""}%`;

  const sql= `
    SELECT * FROM patients
    WHERE full_name LIKE ?
    OR phone LIKE ?
    ORDER BY id ASC
  `;

  db.query(sql, [search, search], (err, results) => {
    if (err) {
      return res.status(500).json({
        message: "Search failed",
        error: err.message
      });
    }

    res.json(results);
  });
});
// ===============================
// DOCTOR MANAGEMENT API
// ===============================

// Get All Doctors
app.get("/api/doctors", async (req, res) => {
  try {
    const [results] = await db.query(
      "SELECT * FROM doctors ORDER BY id DESC"
    );

    res.json(results);
  } catch (err) {
    res.status(500).json({
      message: "Failed to fetch doctors",
      error: err.message
    });
  }
});

// Search Doctors
app.get("/api/doctors/search", (req, res) => {
  const search = `%${req.query.q || ""}%`;

  const sql = `
    SELECT * FROM doctors
    WHERE full_name LIKE ?
    OR specialization LIKE ?
    OR department LIKE ?
    OR phone LIKE ?
    ORDER BY id ASC
  `;

  db.query(
    sql,
    [search, search, search, search],
    (err, results) => {
      if (err) {
        return res.status(500).json({
          message: "Doctor search failed",
          error: err.message
        });
      }

      res.json(results);
    }
  );
});

// Register Doctor
app.post("/api/doctors", (req, res) => {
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

  const sql = `
    INSERT INTO doctors
    (full_name, gender, specialization, department, phone, email, address)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `;

  db.query(
    sql,
    [
      full_name,
      gender || null,
      specialization,
      department || null,
      phone || null,
      email || null,
      address || null
    ],
    (err, result) => {
      if (err) {
        return res.status(500).json({
          message: "Doctor registration failed",
          error: err.message
        });
      }

      res.status(201).json({
        message: "Doctor registered successfully!",
        doctorId: result.insertId
      });
    }
  );
});

// Update Doctor
app.put("/api/doctors/:id", (req, res) => {
  const { id } = req.params;

  const {
    full_name,
    gender,
    specialization,
    department,
    phone,
    email,
    address
  } = req.body;

  const sql = `
    UPDATE doctors
    SET full_name = ?,
        gender = ?,
        specialization = ?,
        department = ?,
        phone = ?,
        email = ?,
        address = ?
    WHERE id = ?
  `;

  db.query(
    sql,
    [
      full_name,
      gender,
      specialization,
      department,
      phone,
      email,
      address,
      id
    ],
    (err, result) => {
      if (err) {
        return res.status(500).json({
          message: "Doctor update failed",
          error: err.message
        });
      }

      if (result.affectedRows === 0) {
        return res.status(404).json({
          message: "Doctor not found"
        });
      }

      res.json({
        message: "Doctor updated successfully!"
      });
    }
  );
});

// Delete Doctor
app.delete("/api/doctors/:id", (req, res) => {
  const { id } = req.params;

  db.query(
    "DELETE FROM doctors WHERE id = ?",
    [id],
    (err, result) => {
      if (err) {
        return res.status(500).json({
          message: "Doctor deletion failed",
          error: err.message
        });
      }

      if (result.affectedRows === 0) {
        return res.status(404).json({
          message: "Doctor not found"
        });
      }

      res.json({
        message: "Doctor deleted successfully!"
      });
    }
  );
});
// GET ALL NURSES
// GET ALL NURSES
// GET ALL APPOINTMENTS
app.get("/api/appointments", async (req, res) => {
  try {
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
// ADD NURSE
app.post("/api/nurses", (req, res) => {
  const {
    full_name,
    gender,
    phone,
    email,
    department,
    address
  } = req.body;

  const sql = `
    INSERT INTO nurses
    (full_name, gender, phone, email, department, address)
    VALUES (?, ?, ?, ?, ?, ?)
  `;

  db.query(
    sql,
    [full_name, gender, phone, email, department, address],
    (err, result) => {
      if (err) {
        return res.status(500).json({ message: err.message });
      }

      res.status(201).json({
        message: "Nurse added successfully",
        id: result.insertId
      });
    }
  );
});

// UPDATE NURSE
app.put("/api/nurses/:id", (req, res) => {
  const {
    full_name,
    gender,
    phone,
    email,
    department,
    address
  } = req.body;

  const sql = `
    UPDATE nurses SET
    full_name = ?,
    gender = ?,
    phone = ?,
    email = ?,
    department = ?,
    address = ?
    WHERE id = ?
  `;

  db.query(
    sql,
    [full_name, gender, phone, email, department, address, req.params.id],
    (err, result) => {
      if (err) {
        return res.status(500).json({ message: err.message });
      }

      if (result.affectedRows === 0) {
        return res.status(404).json({ message: "Nurse not found" });
      }

      res.json({ message: "Nurse updated successfully" });
    }
  );
});

// DELETE NURSE
app.delete("/api/nurses/:id", (req, res) => {
  db.query(
    "DELETE FROM nurses WHERE id = ?",
    [req.params.id],
    (err, result) => {
      if (err) {
        return res.status(500).json({ message: err.message });
      }

      if (result.affectedRows === 0) {
        return res.status(404).json({ message: "Nurse not found" });
      }

      res.json({ message: "Nurse deleted successfully" });
    }
  );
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
app.post("/api/appointments", (req, res) => {
  const {
    patient_id,
    doctor_id,
    appointment_date,
    appointment_time,
    reason,
    status
  } = req.body;

  const sql = `
    INSERT INTO appointments
    (patient_id, doctor_id, appointment_date,
     appointment_time, reason, status)
    VALUES (?, ?, ?, ?, ?, ?)
  `;

  db.query(
    sql,
    [
      patient_id,
      doctor_id,
      appointment_date,
      appointment_time,
      reason,
      status
    ],
    (err, result) => {
      if (err) {
        return res.status(500).json({ message: err.message });
      }

      res.status(201).json({
        message: "Appointment booked successfully",
        id: result.insertId
      });
    }
  );
});

// UPDATE APPOINTMENT
app.put("/api/appointments/:id", (req, res) => {
  const {
    patient_id,
    doctor_id,
    appointment_date,
    appointment_time,
    reason,
    status
  } = req.body;

  const sql =` 
    UPDATE appointments SET
      patient_id = ?,
      doctor_id = ?,
      appointment_date = ?,
      appointment_time = ?,
      reason = ?,
      status = ?
    WHERE id = ?
  `;

  db.query(
    sql,
    [
      patient_id,
      doctor_id,
      appointment_date,
      appointment_time,
      reason,
      status,
      req.params.id
    ],
    (err, result) => {
      if (err) {
        return res.status(500).json({ message: err.message });
      }

      if (result.affectedRows === 0) {
        return res.status(404).json({ message: "Appointment not found" });
      }

      res.json({ message: "Appointment updated successfully" });
    }
  );
});

// DELETE APPOINTMENT
app.delete("/api/appointments/:id", (req, res) => {
  db.query(
    "DELETE FROM appointments WHERE id = ?",
    [req.params.id],
    (err, result) => {
      if (err) {
        return res.status(500).json({ message: err.message });
      }

      if (result.affectedRows === 0) {
        return res.status(404).json({ message: "Appointment not found" });
      }

      res.json({ message: "Appointment deleted successfully" });
    }
  );
});
// DASHBOARD STATISTICS
app.get("/api/dashboard", async (req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT " +
      "(SELECT COUNT(*) FROM patients) AS totalPatients, " +
      "(SELECT COUNT(*) FROM doctors) AS totalDoctors, " +
      "(SELECT COUNT(*) FROM nurses) AS totalNurses, " +
      "(SELECT COUNT(*) FROM appointments) AS totalAppointments"
    );

    res.json(rows[0]);

  } catch (err) {
    res.status(500).json({
      message: "Failed to fetch dashboard statistics",
      error: err.message
    });
  }
});
// Start server
const PORT = process.env.PORT || 5000;


app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});