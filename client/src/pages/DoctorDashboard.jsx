import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./DoctorDashboard.css";

export default function DoctorDashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem("token");
    const savedUser = localStorage.getItem("user");

    if (!token || !savedUser) {
      navigate("/login", { replace: true });
      return;
    }

    try {
      const parsedUser = JSON.parse(savedUser);

      if (parsedUser.role?.toLowerCase() !== "doctor") {
        navigate("/unauthorized", { replace: true });
        return;
      }

      setUser(parsedUser);
    } catch {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      navigate("/login", { replace: true });
    }
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login", { replace: true });
  };

  if (!user) {
    return <p className="doctor-loading">Loading Doctor Dashboard...</p>;
  }

  return (
    <div className="doctor-dashboard">
      <header className="doctor-header">
        <div>
          <h1>Hospital Management System</h1>
          <p>Doctor Portal</p>
        </div>

        <button className="doctor-logout" onClick={handleLogout}>
          Logout
        </button>
      </header>

      <main className="doctor-main">
        <h2>Welcome, Dr. {user.full_name}</h2>
        <p>Welcome to your Doctor Dashboard.</p>

        <div className="doctor-cards">
          <Link to="/doctor/patients" className="doctor-card">
            <h2>Patients</h2>
            <p>View patient information</p>
          </Link>

          <Link to="/doctor/appointments" className="doctor-card">
            <h2>Appointments</h2>
            <p>Manage appointments</p>
          </Link>

          <Link to="/doctor/medical-records" className="doctor-card">
            <h2>Medical Records</h2>
            <p>View medical records</p>
          </Link>
        </div>
      </main>
    </div>
  );
}