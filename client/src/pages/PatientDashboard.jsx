import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./PatientDashboard.css";

export default function PatientDashboard() {
  const [patient, setPatient] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const fetchPatient = async () => {
      try {
        const token = (localStorage.getItem("token") || "").trim();
        const user = JSON.parse(localStorage.getItem("user") || "null");

        if (!token || !user) {
          navigate("/login", { replace: true });
          return;
        }

        if (user.role?.toLowerCase() !== "patient") {
          navigate("/unauthorized", { replace: true });
          return;
        }

        const response = await fetch("/api/patients", {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to load patient data");
        }

        if (Array.isArray(data) && data.length > 0) {
          setPatient(data[0]);
        } else if (data && !Array.isArray(data) && data.id) {
          setPatient(data);
        } else {
          setError("Your patient profile has not been registered yet.");
        }
      } catch (err) {
        setError(err.message || "Something went wrong.");
      } finally {
        setLoading(false);
      }
    };

    fetchPatient();
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login", { replace: true });
  };

  if (loading) {
    return (
      <div className="patient-page">
        <p className="patient-message">Loading Patient Data...</p>
      </div>
    );
  }

  return (
    <div className="patient-page">
      <header className="patient-header">
        <div>
          <h1>Hospital Management System</h1>
          <p>Patient Portal</p>
        </div>
        <button className="back-btn" onClick={handleLogout}>
          Logout
        </button>
      </header>

      <main className="patient-card">
        <h1>Patient Dashboard</h1>
        <p>Welcome to Patient Portal</p>

        {error && <p className="patient-message">{error}</p>}

        {patient && (
          <section className="patient-information">
            <h2>My Personal Information</h2>
            <p><strong>Patient ID:</strong> {patient.id}</p>
            <p><strong>Full Name:</strong> {patient.full_name}</p>
            <p><strong>Gender:</strong> {patient.gender}</p>
            <p><strong>Age:</strong> {patient.age}</p>
            <p><strong>Phone:</strong> {patient.phone}</p>
            <p><strong>Address:</strong> {patient.address}</p>
          </section>
        )}
      </main>
    </div>
  );
}