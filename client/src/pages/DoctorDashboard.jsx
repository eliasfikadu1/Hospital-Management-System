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

  if (!user) return <p>Loading Doctor Dashboard...</p>;

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-blue-900 text-white p-5 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">Hospital Management System</h1>
          <p className="text-sm">Doctor Portal</p>
        </div>

        <button
          onClick={handleLogout}
          className="bg-red-600 px-4 py-2 rounded-lg hover:bg-red-700"
        >
          Logout
        </button>
      </header>

      <main className="max-w-6xl mx-auto p-6">
        <h2 className="text-3xl font-bold text-gray-800">
          Welcome, Dr. {user.full_name}
        </h2>

        <p className="text-gray-600 mt-2">
          Welcome to your Doctor Dashboard.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mt-8">
          <Link
            to="/doctor/patients"
            className="bg-white p-6 rounded-xl shadow hover:shadow-lg"
          >
            <h3 className="text-xl font-bold text-blue-900">Patients</h3>
            <p className="text-gray-600 mt-2">View patient information</p>
          </Link>

          <Link
            to="/doctor/appointments"
            className="bg-white p-6 rounded-xl shadow hover:shadow-lg"
          >
            <h3 className="text-xl font-bold text-blue-900">Appointments</h3>
            <p className="text-gray-600 mt-2">Manage appointments</p>
          </Link>

          <Link
            to="/doctor/medical-records"
            className="bg-white p-6 rounded-xl shadow hover:shadow-lg"
          >
            <h3 className="text-xl font-bold text-blue-900">Medical Records</h3>
            <p className="text-gray-600 mt-2">View medical records</p>
          </Link>
        </div>
      </main>
    </div>
  );
}