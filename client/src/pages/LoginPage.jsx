import { useState } from "react";
import {
  HeartPulse,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import "./LoginPage.css";

const API_URL = "https://hospital-management-system-9s87.onrender.com/api/auth/login";

export default function LoginPage() {
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Login failed");
      }

      // Save user information
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      console.log("LOGIN TOKEN RECEIVED:", Boolean(data.token));
console.log("LOGIN TOKEN LENGTH:", data.token?.length);

const role = String(data.user.role || "")
  .toLowerCase()
  .trim();

console.log("LOGIN ROLE:", role);

if (role === "admin") {
  navigate("/dashboard", { replace: true });
} else if (role === "doctor") {
  navigate("/doctor/dashboard", { replace: true });
} else if (role === "nurse") {
  navigate("/nurse/dashboard", { replace: true });
} else if (role === "patient") {
  navigate("/patient/dashboard", { replace: true });
} else {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  throw new Error("Invalid user role: " + role);
}

    } catch (err) {
      setError(err.message || "Unable to connect to server");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-left">
        <a href="/" className="login-logo">
          <HeartPulse size={38} />
          <div>
            <h2>HealthCare<span>+</span></h2>
            <small>Hospital Management System</small>
          </div>
        </a>

        <div className="login-welcome">
          <span className="login-tag">WELCOME BACK</span>
          <h1>
            Your Health,<br />
            <span>Our Priority.</span>
          </h1>
          <p>
            Access your healthcare dashboard securely.
            Manage appointments, medical records and
            healthcare services in one place.
          </p>
          <div className="login-security">
            <ShieldCheck size={22} />
            <span>Secure Healthcare Access</span>
          </div>
        </div>

        <div className="login-copy">
          © 2026 HealthCare+. All Rights Reserved.
        </div>
      </div>

      <div className="login-right">
        <div className="login-card">
          <div className="login-card-icon">
            <HeartPulse size={30} />
          </div>

          <h2>Sign In</h2>
          <p className="login-subtitle">
            Enter your details to access your account.
          </p>

          <form onSubmit={handleLogin}>
            <label>Email Address</label>
            <div className="login-input">
              <Mail size={19} />
              <input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <label>Password</label>
            <div className="login-input">
              <Lock size={19} />
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
              </button>
            </div>

            {error && (
              <p style={{ color: "red", marginTop: "10px" }}>
                {error}
              </p>
            )}

            <div className="login-options">
              <label className="remember-label">
                <input type="checkbox" />
                Remember me
              </label>
              <a href="/forgot-password">Forgot Password?</a>
            </div>

            <button
              type="submit"
              className="login-submit"
              disabled={loading}
            >
              {loading ? "Signing In..." : "Sign In"}
              {!loading && <ArrowRight size={19} />}
            </button>
          </form>

          <div className="login-divider">
            <span>OR</span>
          </div>

          <p className="login-register">
            Don't have an account?
            <a href="/register"> Create Account</a>
          </p>

          <a href="/" className="login-back">
            Back to Home
          </a>
        </div>
      </div>
    </div>
  );
}