import { useState, useEffect } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";

import {
  HeartPulse,
  LayoutDashboard,
  Users,
  Stethoscope,
  UserRound,
  CalendarDays,
  FileText,
  Pill,
  FlaskConical,
  CreditCard,
  BarChart3,
  LogOut,
  Menu,
  Bell,
  Search,
  TrendingUp,
  Clock,
  CheckCircle2,
  MoreHorizontal,
} from "lucide-react";

import "./Dashboard.css";

export default function Dashboard() {
  const [stats, setStats] = useState({
    totalPatients: 0,
    totalDoctors: 0,
    totalNurses: 0,
    totalAppointments: 0,
  });

  const [pendingPatients, setPendingPatients] = useState([]);
  const [activePage, setActivePage] = useState("Dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navigate = useNavigate();

  // Logged-in user
  let user = null;

  try {
    user = JSON.parse(localStorage.getItem("user") || "null");
  } catch (error) {
    console.error("Invalid user data:", error);
  }

  // Fetch dashboard statistics
  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token) return;

    fetch("/api/dashboard", {
      headers: {
        Authorization:` Bearer ${token}`,
      },
    })
      .then((res) => {
        if (!res.ok) {
          throw new Error("Failed to fetch dashboard data");
        }
        return res.json();
      })
      .then((data) => {
        setStats(data);
      })
      .catch((err) => {
        console.error("Dashboard error:", err);
      });
  }, []);

  // Fetch pending patient accounts
  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token) return;

    fetch("/api/patients/available-users", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then((res) => {
        if (!res.ok) {
          throw new Error("Failed to load pending patients");
        }
        return res.json();
      })
      .then((data) => {
        setPendingPatients(Array.isArray(data) ? data : []);
      })
      .catch((err) => {
        console.error("Pending patients error:", err);
      });
  }, []);

  // Sidebar navigation
  const navigation = [
    {
      name: "Dashboard",
      icon: LayoutDashboard,
      path: "/dashboard",
    },
    {
      name: "Patients",
      icon: Users,
      path: "/patients",
    },
    {
      name: "Doctors",
      icon: Stethoscope,
      path: "/doctors",
    },
    {
      name: "Nurses",
      icon: UserRound,
      path: "/nurses",
    },
    {
      name: "Appointments",
      icon: CalendarDays,
      path: "/appointments",
    },
    {
      name: "Medical Records",
      icon: FileText,
      path: "/medicalrecords",
    },
    {
      name: "Prescriptions",
      icon: Pill,
      path: "/prescriptions",
    },
    {
      name: "Laboratory",
      icon: FlaskConical,
      path: "/laboratory",
    },
    {
      name: "Billing",
      icon: CreditCard,
      path: "/billing",
    },
    {
      name: "Reports",
      icon: BarChart3,
      path: "/reports",
    },
  ];

  // Statistics cards
  const statistics = [
    {
      title: "Total Patients",
      value: stats.totalPatients,
      icon: Users,
      color: "blue",
    },
    {
      title: "Total Doctors",
      value: stats.totalDoctors,
      icon: Stethoscope,
      color: "green",
    },
    {
      title: "Total Nurses",
      value: stats.totalNurses,
      icon: UserRound,
      color: "purple",
    },
    {
      title: "Appointments",
      value: stats.totalAppointments,
      icon: CalendarDays,
      color: "orange",
    },
  ];

  // Recent appointments (demo data)
  const appointments = [
    {
      name: "Abebe Kebede",
      department: "Cardiology",
      doctor: "Dr. Michael",
      time: "09:00 AM",
      status: "Confirmed",
      },
    {
      name: "Sara Ahmed",
      department: "Neurology",
      doctor: "Dr. Helen",
      time: "10:30 AM",
      status: "Pending",
    },
    {
      name: "Dawit Tadesse",
      department: "Pediatrics",
      doctor: "Dr. John",
      time: "11:00 AM",
      status: "Confirmed",
    },
    {
      name: "Mekdes Bekele",
      department: "General Medicine",
      doctor: "Dr. David",
      time: "01:30 PM",
      status: "Completed",
    },
  ];

  // Logout
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    navigate("/login", { replace: true });
  };

  return (
    <div className="dashboard-layout">

      {/* SIDEBAR */}
      <aside
        className={`dashboard-sidebar ${
          sidebarOpen ? "show" : ""
        }`}
      >
        <div className="dashboard-logo">
          <HeartPulse size={34} />

          <div>
            <h2>
              HealthCare<span>+</span>
            </h2>
            <small>Admin Panel</small>
          </div>

          <button
            className="sidebar-close"
            onClick={() => setSidebarOpen(false)}
          >
            ×
          </button>
        </div>

        <p className="sidebar-label">MAIN MENU</p>

        <nav className="dashboard-nav">
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                to={item.path}
                key={item.name}
                className={({ isActive }) =>
                  isActive
                    ? "dashboard-nav-link active"
                    : "dashboard-nav-link"
                }
                onClick={() => {
                  setActivePage(item.name);
                  setSidebarOpen(false);
                }}
              >
                <Icon size={20} />
                <span>{item.name}</span>
              </NavLink>
            );
          })}
        </nav>

        <button
          className="dashboard-logout"
          onClick={handleLogout}
        >
          <LogOut size={20} />
          <span>Logout</span>
        </button>
      </aside>

      {/* MAIN CONTENT */}
      <main className="dashboard-main">

  {/* TOPBAR */}
  <header className="dashboard-topbar">
    <div className="dashboard-top-left">
      <button
        className="dashboard-menu"
        onClick={() => setSidebarOpen(!sidebarOpen)}
      >
        <Menu />
      </button>

      <div>
        <h2>{activePage}</h2>
        <p>
          Welcome back, {user?.full_name || "User"}!
        </p>
      </div>
    </div>

          <div className="dashboard-top-right">
            <div className="dashboard-search">
              <Search size={19} />
              <input
                type="text"
                placeholder="Search here..."
              />
            </div>

            <button className="dashboard-notification">
              <Bell size={21} />
              <span></span>
            </button>

            <div className="dashboard-profile">
              <div className="profile-avatar">
                {(user?.full_name || "A")
                  .charAt(0)
                  .toUpperCase()}
              </div>

              <div>
                <strong>
                  {user?.full_name || "User"}
                </strong>

                <small>
                  {user?.role || "User"}
                </small>
              </div>
            </div>
          </div>
        </header>

        {/* DASHBOARD CONTENT */}
        <div className="dashboard-content">

          {/* WELCOME SECTION */}
          <div className="dashboard-welcome">
            <div>
              <h1>Hospital Overview</h1>
              <p>
                Here is what's happening in your hospital today.
              </p>
            </div>
            <div className="dashboard-date">
              <CalendarDays size={18} />
              <span>Today's Overview</span>
            </div>
          </div>

          {/* STATISTICS */}
          <div className="dashboard-stats">
            {statistics.map((item) => {
              const Icon = item.icon;

              return (
                <div className="stat-card" key={item.title}>
                  <div className={`stat-icon ${item.color}`}>
                    <Icon size={25} />
                  </div>

                  <div className="stat-info">
                    <p>{item.title}</p>
                    <h2>{item.value}</h2>

                    <small>
                      <TrendingUp size={14} />
                      Hospital statistics
                    </small>
                  </div>

                  <MoreHorizontal className="stat-more" />
                </div>
              );
            })}
          </div>

          {/* PENDING PATIENT REQUESTS */}
          <div className="dashboard-panel appointment-panel">
            <div className="panel-heading">
              <div>
                <h3>Pending Patient Requests</h3>
                <p>
                  Registered accounts waiting for patient registration
                </p>
              </div>

              <span className="status-badge pending">
                {pendingPatients.length} Pending
              </span>
            </div>

            <div className="table-responsive">
              <table className="appointment-table">
                <thead>
                  <tr>
                    <th>Patient Name</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {pendingPatients.length > 0 ? (
                    pendingPatients.map((patient) => (
                      <tr key={patient.id}>
                        <td>{patient.full_name}</td>
                        <td>{patient.email}</td>
                        <td>{patient.role}</td>
                        <td>
                          <Link
                            to="/patients"
                            className="view-all-btn"
                          >
                            Complete Registration
                          </Link>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={4}>
                        No pending patient requests.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* MIDDLE SECTION */}
          <div className="dashboard-middle">

            {/* ACTIVITY CHART */}
            <div className="dashboard-panel">
              <div className="panel-heading">
                <div>
                  <h3>Hospital Activity</h3>
                  <p>Weekly patient statistics</p>
                </div>

                <select defaultValue="This Week">
                  <option>This Week</option>
                  <option>This Month</option>
                </select>
              </div>

              <div className="activity-chart">
                {[
                  { day: "Mon", value: 65 },
                  { day: "Tue", value: 85 },
                  { day: "Wed", value: 55 },
                  { day: "Thu", value: 95 },
                  { day: "Fri", value: 75 },
                  { day: "Sat", value: 45 },
                  { day: "Sun", value: 70 },
                ].map((item) => (
                  <div className="chart-column" key={item.day}>
                    <div className="chart-bar-area">
                      <div
                        className="chart-bar"
                        style={{
                          height: `${item.value}%,
                        `}}
                      />
                    </div>
                    <span>{item.day}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* QUICK SUMMARY */}
            <div className="dashboard-panel quick-panel">
              <h3>Quick Summary</h3>
              <p>Today's hospital activities</p>

              <div className="quick-item">
                <div className="quick-icon blue">
                  <CalendarDays />
                </div>

                <div>
                  <strong>24</strong>
                  <small>New Appointments</small>
                </div>
              </div>

              <div className="quick-item">
                <div className="quick-icon green">
                  <CheckCircle2 />
                </div>

                <div>
                  <strong>18</strong>
                  <small>Completed Visits</small>
                </div>
              </div>

              <div className="quick-item">
                <div className="quick-icon orange">
                  <Clock />
                </div>

                <div>
                  <strong>6</strong>
                  <small>Pending Appointments</small>
                </div>
              </div>
            </div>
          </div>

          {/* RECENT APPOINTMENTS */}
          <div className="dashboard-panel appointment-panel">
            <div className="panel-heading">
              <div>
                <h3>Recent Appointments</h3>
                <p>Latest patient appointments</p>
              </div>

              <Link
                to="/appointments"
                className="view-all-btn"
              >
                View All
              </Link>
            </div>

            <div className="table-responsive">
              <table className="appointment-table">
                <thead>
                  <tr>
                    <th>Patient Name</th>
                    <th>Department</th>
                    <th>Doctor</th>
                    <th>Time</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>
                  {appointments.map((item, index) => (
                    <tr key={index}>
                      <td>
                        <div className="patient-name">
                          <div className="patient-avatar">
                            {item.name.charAt(0)}
                          </div>

                          {item.name}
                        </div>
                      </td>

                      <td>{item.department}</td>
                      <td>{item.doctor}</td>
                      <td>{item.time}</td>

                      <td>
                        <span
                          className={`status-badge ${item.status.toLowerCase()}`}
                        >
                          {item.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      </main>
    </div>
  );
}