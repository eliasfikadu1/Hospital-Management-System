import { useEffect, useState } from "react";
import {
  Users,
  UserRound,
  Stethoscope,
  CalendarDays,
  Receipt,
  DollarSign,
  CheckCircle,
  Clock
} from "lucide-react";

import "./ReportsPage.css";

const API_URL = "http://localhost:5000/api/reports";

function ReportsPage() {
  const [reports, setReports] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(API_URL)
      .then((res) => {
        if (!res.ok) {
          throw new Error("Failed to load reports");
        }
        return res.json();
      })
      .then((data) => {
        setReports(data);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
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
        Error: {error}
      </div>
    );
  }

  const stats = [
    {
      title: "Total Patients",
      value: reports.totalPatients,
      icon: <Users />,
      color: "blue"
    },
    {
      title: "Total Doctors",
      value: reports.totalDoctors,
      icon: <Stethoscope />,
      color: "green"
    },
    {
      title: "Total Nurses",
      value: reports.totalNurses,
      icon: <UserRound />,
      color: "purple"
    },
    {
      title: "Appointments",
      value: reports.totalAppointments,
      icon: <CalendarDays />,
      color: "orange"
    },
    {
      title: "Total Bills",
      value: reports.totalBills,
      icon: <Receipt />,
      color: "pink"
    },
    {
      title: "Total Revenue",
      value: `${reports.totalRevenue} Birr`,
      icon: <DollarSign />,
      color: "teal"
    },
    {
      title: "Paid Amount",
      value: `${reports.paidAmount} Birr`,
      icon: <CheckCircle />,
      color: "green"
    },
    {
      title: "Pending Amount",
      value: `${reports.pendingAmount} Birr`,
      icon: <Clock />,
      color: "orange"
    }
  ];

  return (
    <div className="reports-page">

      <div className="reports-header">
        <div>
          <h1>Reports & Analytics</h1>
          <p>
            Hospital overview and financial statistics
          </p>
        </div>

        <button onClick={() => window.location.reload()}>
          Refresh Reports
        </button>
      </div>

      <div className="reports-grid">

        {stats.map((item, index) => (
          <div className="report-card" key={index}>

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
          Total registered patients: {reports.totalPatients}
        </p>

        <p>
          Total medical staff: {
            Number(reports.totalDoctors) +
            Number(reports.totalNurses)
          }
        </p>

        <p>
          Total appointments: {reports.totalAppointments}
        </p>

        <p>
          Total bills generated: {reports.totalBills}
        </p>

      </div>

    </div>
  );
}

export default ReportsPage;