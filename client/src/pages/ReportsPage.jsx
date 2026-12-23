import { useEffect, useState } from "react";
import {
  Users,
  UserRound,
  Stethoscope,
  CalendarDays,
  Receipt,
  DollarSign,
  CheckCircle,
  Clock,
} from "lucide-react";

import "./ReportsPage.css";

const API_URL = "/api/reports";

function ReportsPage() {
  const [reports, setReports] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const token = localStorage.getItem("token");

  let user = {};
  try {
    user = JSON.parse(localStorage.getItem("user") || "{}");
  } catch {
    user = {};
  }

  const role = user.role;

  // Fetch reports with authentication
  const fetchReports = async () => {
    if (!token) {
      setError("Authentication token not found. Please login again.");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await fetch(API_URL, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.message || "Failed to load reports.");
      }

      setReports(data);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  if (loading) {
    return (
      <div className="reports-message">
        Loading Reports...
      </div>
    );
  }

  if (error) {
    return (
      <div className="reports-error">
        <p>Error: {error}</p>
        <button type="button" onClick={fetchReports}>
          Try Again
        </button>
      </div>
    );
  }

  if (!reports) {
    return (
      <div className="reports-message">
        No report data available.
      </div>
    );
  }

  const stats = [
    {
      title: "Total Patients",
      value: reports.totalPatients ?? 0,
      icon: <Users />,
      color: "blue",
    },
    {
      title: "Total Doctors",
      value: reports.totalDoctors ?? 0,
      icon: <Stethoscope />,
      color: "green",
    },
    {
      title: "Total Nurses",
      value: reports.totalNurses ?? 0,
      icon: <UserRound />,
      color: "purple",
    },
    {
      title: "Appointments",
      value: reports.totalAppointments ?? 0,
      icon: <CalendarDays />,
      color: "orange",
    },
    {
      title: "Total Bills",
      value: reports.totalBills ?? 0,
      icon: <Receipt />,
      color: "pink",
    },
    {
      title: "Total Revenue",
      value: `${Number(reports.totalRevenue || 0).toLocaleString()} Birr`,
      icon: <DollarSign />,
      color: "teal",
    },
    {
      title: "Paid Amount",
      value: `${Number(reports.paidAmount || 0).toLocaleString()} Birr`,
      icon: <CheckCircle />,
      color: "green",
    },
    {
      title: "Pending Amount",
      value: `${Number(reports.pendingAmount || 0).toLocaleString()} Birr`,
      icon: <Clock />,
      color: "orange",
    },
  ];

  return (
    <div className="reports-page">
      <div className="reports-header">
        <div>
          <h1>Reports & Analytics</h1>
          <p>Hospital overview and financial statistics</p>
          <p>
            Logged in as: <strong>{role || "Unknown"}</strong>
          </p>
        </div>

        <button type="button" onClick={fetchReports}>
          Refresh Reports
        </button>
      </div>

      <div className="reports-grid">
        {stats.map((item) => (
          <div className="report-card" key={item.title}>
            <div className={`report-icon ${item.color}`}>
              {item.icon}
            </div>

            <div>
              <p>{item.title}</p>
              <h2>{item.value}</h2>
            </div>
          </div>
        ))}
      </div>

      <div className="reports-bottom">
        <h2>Hospital Summary</h2>

        <p>
          Total registered patients: {reports.totalPatients ?? 0}
        </p>
        <p>
          Total medical staff:{" "}
          {Number(reports.totalDoctors || 0) +
            Number(reports.totalNurses || 0)}
        </p>

        <p>
          Total appointments: {reports.totalAppointments ?? 0}
        </p>

        <p>
          Total bills generated: {reports.totalBills ?? 0}
        </p>
      </div>
    </div>
  );
}

export default ReportsPage;