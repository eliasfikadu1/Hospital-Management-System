import express from "express";
import db from "../config/db.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET;

// REGISTER
router.post("/register", async (req, res) => {
  const connection = await db.getConnection();

  try {
    const {
      full_name,
      username,
      email,
      password,
      role,
      phone,
      gender,
      specialization,
      department,
      address
    } = req.body;

    if (!full_name || !username || !email || !password) {
      return res.status(400).json({
        message: "Please fill all required fields"
      });
    }

    const selectedRole = role || "patient";

    if (!["patient", "doctor", "nurse"].includes(selectedRole)) {
      return res.status(400).json({
        message: "Invalid registration role"
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        message: "Password must contain at least 8 characters"
      });
    }

    if (selectedRole !== "patient") {
      if (!phone || !gender || !department || !address) {
        return res.status(400).json({
          message: "Please complete your professional information"
        });
      }

      if (selectedRole === "doctor" && !specialization) {
        return res.status(400).json({
          message: "Doctor specialization is required"
        });
      }
    }

    const [existing] = await connection.query(
      "SELECT id FROM users WHERE username = ? OR email = ?",
      [username, email]
    );

    if (existing.length > 0) {
      return res.status(409).json({
        message: "Username or email already exists"
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const status =
      selectedRole === "patient" ? "approved" : "pending";

    await connection.beginTransaction();

    const [result] = await connection.query(`
      INSERT INTO users
       (full_name, username, email, password, role, status)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        full_name,
        username,
        email,
        hashedPassword,
        selectedRole,
        status
      ]
    );

    const userId = result.insertId;

    if (selectedRole === "doctor") {
      await connection.query(`
        INSERT INTO doctors
         (user_id, full_name, gender, specialization,
          department, phone, email, address)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          userId,
          full_name,
          gender,
          specialization,
          department,
          phone,
          email,
          address
        ]
      );
    }

    if (selectedRole === "nurse") {
      await connection.query(`
        INSERT INTO nurses
         (user_id, full_name, gender, phone,
          email, department, address)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          userId,
          full_name,
          gender,
          phone,
          email,
          department,
          address
        ]
      );
    }

    await connection.commit();

    return res.status(201).json({
      message:
        status === "pending"
          ? "Registration successful. Waiting for admin approval."
          : "Patient account registered successfully",
      role: selectedRole,
      status
    });

  } catch (error) {
    await connection.rollback();

    console.error("Register Error:", error);

    return res.status(500).json({
      message: "Registration failed"
    });

  } finally {
    connection.release();
  }
});

// LOGIN
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password are required"
      });
    }

    const [users] = await db.query(
      "SELECT * FROM users WHERE email = ?",
      [email]
    );

    if (users.length === 0) {
      return res.status(401).json({
        message: "Invalid email or password"
      });
    }

    const user = users[0];
const validPassword = await bcrypt.compare(
      password,
      user.password
    );

    if (!validPassword) {
      return res.status(401).json({
        message: "Invalid email or password"
      });
    }

    if (user.status === "pending") {
      return res.status(403).json({
        message: "Your account is waiting for admin approval"
      });
    }

    if (user.status === "rejected") {
      return res.status(403).json({
        message: "Your registration has been rejected"
      });
    }

    if (!JWT_SECRET) {
      throw new Error("JWT_SECRET is not configured");
    }

    const token = jwt.sign(
      {
        id: user.id,
        email: user.email,
        role: user.role
      },
      JWT_SECRET,
      { expiresIn: "1d" }
    );

    return res.json({
      message: "Login successful",
      token,
      user: {
        id: user.id,
        full_name: user.full_name,
        email: user.email,
        role: user.role,
        status: user.status
      }
    });

  } catch (error) {
    console.error("Login Error:", error);

    return res.status(500).json({
      message: "Login failed"
    });
  }
});

export default router;