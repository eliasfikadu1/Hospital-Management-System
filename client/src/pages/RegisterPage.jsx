import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  HeartPulse,
  User,
  Mail,
  Phone,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  Briefcase,
  MapPin
} from "lucide-react";

import "./RegisterPage.css";

const API_URL =
  "https://hospital-management-system-9s87.onrender.com/api/auth/register";

export default function RegisterPage() {
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    fullName: "",
    username: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    role: "patient",
    gender: "",
    specialization: "",
    department: "",
    address: ""
  });

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));

    setError("");
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match!");
      return;
    }

    if (formData.password.length < 8) {
      setError("Password must contain at least 8 characters!");
      return;
    }

    // Professional information validation
    if (formData.role !== "patient") {
      if (
        !formData.phone.trim() ||
        !formData.gender ||
        !formData.department.trim() ||
        !formData.address.trim()
      ) {
        setError("Please complete your professional information");
        return;
      }

      if (
        formData.role === "doctor" &&
        !formData.specialization.trim()
      ) {
        setError("Doctor specialization is required");
        return;
      }
    }

    setLoading(true);

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          full_name: formData.fullName.trim(),
          username: formData.username.trim(),
          email: formData.email.trim(),
          password: formData.password,
          role: formData.role,
          phone: formData.phone.trim(),
          gender: formData.gender,
          specialization: formData.specialization.trim(),
          department: formData.department.trim(),
          address: formData.address.trim()
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Registration failed");
      }

      alert(data.message || "Registration successful!");

      navigate("/login");

    } catch (err) {
      console.error("Registration Error:", err);
      setError(err.message || "Unable to connect to server");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-page">

      {/* LEFT SIDE */}
      <div className="register-left">

        <a href="/" className="register-logo">
          <HeartPulse size={38} />
          <div>
            <h2>
              HealthCare<span>+</span>
            </h2>
            <small>Hospital Management System</small>
          </div>
        </a>

        <div className="register-welcome">
          <span className="register-tag">
            JOIN HEALTHCARE+
          </span>

          <h1>
            Create Your
            <br />
            <span>Account Today.</span>
          </h1>

          <p>
            Join our healthcare platform and enjoy
            convenient access to medical services,
            appointments and patient care.
          </p>

          <div className="register-security">
            <ShieldCheck size={23} />
            <span>Your Information is Secure</span>
          </div>
        </div>

        <div className="register-copy">
          © 2026 HealthCare+. All Rights Reserved.
        </div>
      </div>
      {/* RIGHT SIDE */}
      <div className="register-right">
        <div className="register-card">

          <div className="register-icon">
            <User size={30} />
          </div>

          <h2>Create Account</h2>

          <p className="register-subtitle">
            Fill in your information to get started.
          </p>

          <form onSubmit={handleRegister}>

            {/* FULL NAME */}
            <label>Full Name</label>
            <div className="register-input">
              <User size={19} />
              <input
                type="text"
                name="fullName"
                placeholder="Enter your full name"
                value={formData.fullName}
                onChange={handleChange}
                required
              />
            </div>

            {/* USERNAME */}
            <label>Username</label>
            <div className="register-input">
              <User size={19} />
              <input
                type="text"
                name="username"
                placeholder="Enter username"
                value={formData.username}
                onChange={handleChange}
                required
              />
            </div>

            {/* EMAIL */}
            <label>Email Address</label>
            <div className="register-input">
              <Mail size={19} />
              <input
                type="email"
                name="email"
                placeholder="Enter your email"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>

            {/* PHONE */}
            <label>Phone Number</label>
            <div className="register-input">
              <Phone size={19} />
              <input
                type="tel"
                name="phone"
                placeholder="+251 9XXXXXXXX"
                value={formData.phone}
                onChange={handleChange}
                required
              />
            </div>

            {/* ROLE */}
            <label>Select Role</label>
            <div className="register-input">
              <User size={19} />
              <select
                name="role"
                value={formData.role}
                onChange={handleChange}
                required
              >
                <option value="patient">Patient</option>
                <option value="doctor">Doctor</option>
                <option value="nurse">Nurse</option>
              </select>
            </div>

            {/* PROFESSIONAL INFORMATION */}
            {formData.role !== "patient" && (
              <>
                <h3 className="professional-title">
                  Professional Information
                </h3>

                {/* GENDER */}
                <label>Gender *</label>
                <div className="register-input">
                  <User size={19} />
                  <select
                    name="gender"
                    value={formData.gender}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select Gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                  </select>
                </div>

                {/* DOCTOR SPECIALIZATION */}
                {formData.role === "doctor" && (
                  <>
                    <label>Specialization *</label>
                    <div className="register-input">
                      <Briefcase size={19} />
                      <input
                        type="text"
                        name="specialization"
                        placeholder="e.g. Cardiologist"
                        value={formData.specialization}
                        onChange={handleChange}
                        required
                      />
                    </div>
                  </>
                )}
                {/* DEPARTMENT */}
                <label>Department *</label>
                <div className="register-input">
                  <Briefcase size={19} />
                  <input
                    type="text"
                    name="department"
                    placeholder="Enter department"
                    value={formData.department}
                    onChange={handleChange}
                    required
                  />
                </div>

                {/* ADDRESS */}
                <label>Address *</label>
                <div className="register-input">
                  <MapPin size={19} />
                  <input
                    type="text"
                    name="address"
                    placeholder="Enter your address"
                    value={formData.address}
                    onChange={handleChange}
                    required
                  />
                </div>
              </>
            )}

            {/* PASSWORD */}
            <label>Password</label>
            <div className="register-input">
              <Lock size={19} />
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Create password"
                value={formData.password}
                onChange={handleChange}
                minLength={8}
                required
              />

              <button
                type="button"
                className="register-eye"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? (
                  <EyeOff size={19} />
                ) : (
                  <Eye size={19} />
                )}
              </button>
            </div>

            {/* CONFIRM PASSWORD */}
            <label>Confirm Password</label>
            <div className="register-input">
              <Lock size={19} />
              <input
                type={showConfirm ? "text" : "password"}
                name="confirmPassword"
                placeholder="Confirm your password"
                value={formData.confirmPassword}
                onChange={handleChange}
                required
              />

              <button
                type="button"
                className="register-eye"
                onClick={() => setShowConfirm(!showConfirm)}
              >
                {showConfirm ? (
                  <EyeOff size={19} />
                ) : (
                  <Eye size={19} />
                )}
              </button>
            </div>

            {/* ERROR */}
            {error && (
              <p style={{ color: "red", marginTop: "10px" }}>
                {error}
              </p>
            )}

            {/* SUBMIT */}
            <button
              type="submit"
              className="register-submit"
              disabled={loading}
            >
              {loading ? "Creating Account..." : "Create Account"}
              {!loading && <ArrowRight size={19} />}
            </button>

          </form>
        </div>
      </div>
    </div>
  );
}