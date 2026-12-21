import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

export default function PatientDashboard() {
  const [patient, setPatient] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const fetchPatient = async () => {
      try {
        const token = localStorage.getItem("token");
        const user = JSON.parse(localStorage.getItem("user") || "null");

        if (!token || !user) {
          navigate("/login");
          return;
        }

        if (user.role !== "patient") {
          navigate("/unauthorized");
          return;
        }

        const response = await fetch(
          "https://hospital-management-system-9s87.onrender.com/api/patients",
          {
            headers: {
              Authorization: `Bearer ${token},
              "Content-Type": "application/json",
            `},
          }
        );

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

  if (loading) {
    return <h2 style={{ textAlign: "center" }}>Loading Patient Data...</h2>;
  }

  return (
    <div style={{
      minHeight: "100vh",
      background: "#f0fdf4",
      padding: "30px 15px",
      fontFamily: "Arial, sans-serif"
    }}>
      <div style={{
        maxWidth: "700px",
        margin: "auto",
        background: "white",
        padding: "25px",
        borderRadius: "12px",
        boxShadow: "0 4px 15px rgba(0,0,0,0.1)"
      }}>
        <h1 style={{ color: "#166534", textAlign: "center" }}>
          Patient Dashboard
        </h1>

        <p style={{ textAlign: "center", color: "#555" }}>
          Welcome to Patient Portal
        </p>

        {error && (
          <p style={{ color: "red", textAlign: "center" }}>
            {error}
          </p>
        )}

        {patient && (
          <div style={{ marginTop: "25px" }}>
            <h2 style={{ color: "#166534" }}>My Personal Information</h2>

            <p><strong>Patient ID:</strong> {patient.id}</p>
            <p><strong>Full Name:</strong> {patient.full_name}</p>
            <p><strong>Gender:</strong> {patient.gender}</p>
            <p><strong>Age:</strong> {patient.age}</p>
            <p><strong>Phone:</strong> {patient.phone}</p>
            <p><strong>Address:</strong> {patient.address}</p>
          </div>
        )}

        <button
          onClick={() => {
            localStorage.removeItem("token");
            localStorage.removeItem("user");
            navigate("/login");
          }}
        >
          Logout
        </button>
      </div>
    </div>
  );
}