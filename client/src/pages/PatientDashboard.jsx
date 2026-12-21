import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./NurseDashboard.css";

export default function NurseDashboard() {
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

      if (parsedUser.role?.toLowerCase() !== "nurse") {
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
    return <p className="nurse-loading">Loading Nurse Dashboard...</p>;
  }

  return (
    <div className="nurse-dashboard">
      <header className="nurse-header">
        <div>
          <h1>Hospital Management System</h1>
          <p>Nurse Portal</p>
        </div>

        <button onClick={handleLogout} className="nurse-logout">
          Logout
        </button>
      </header>

      <main className="nurse-main">
        <h2>Welcome, {user.full_name}</h2>

        <p className="nurse-welcome">
          Welcome to your Nurse Dashboard.
          Manage your daily nursing activities here.
        </p>

        <div className="nurse-cards">
          <Link to="/nurse/patients" className="nurse-card">
            <div className="nurse-icon">👩‍⚕️</div>
            <h3>Patients</h3>
            <p>View patient information</p>
          </Link>

          <Link to="/nurse/appointments" className="nurse-card">
            <div className="nurse-icon">📅</div>
            <h3>Appointments</h3>
            <p>View patient appointments</p>
          </Link>

          <Link to="/nurse/laboratory" className="nurse-card">
            <div className="nurse-icon">🧪</div>
            <h3>Laboratory</h3>
            <p>View laboratory information</p>
          </Link>
        </div>
      </main>
    </div>
  );
}