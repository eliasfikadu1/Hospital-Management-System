import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  UserPlus,
  Search,
  Edit,
  Trash2,
  Eye,
  X,
  ArrowLeft,
  CheckCircle,
  Clock
} from "lucide-react";

import "./DoctorPage.css";

const API_URL =
  "https://hospital-management-system-9s87.onrender.com/api/doctors";

const getAuthHeaders = () => {
  const token = localStorage.getItem("token");

  return {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json"
  };
};

export default function DoctorPage() {
  const [doctors, setDoctors] = useState([]);
  const [pendingDoctors, setPendingDoctors] = useState([]);

  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [selectedDoctor, setSelectedDoctor] = useState(null);

  const [loading, setLoading] = useState(true);
  const [loadingPending, setLoadingPending] = useState(true);

  const emptyForm = {
    full_name: "",
    gender: "",
    specialization: "",
    department: "",
    phone: "",
    email: "",
    address: ""
  };

  const [form, setForm] = useState(emptyForm);

  // =====================================
  // FETCH APPROVED DOCTORS
  // =====================================
  const fetchDoctors = async () => {
    try {
      setLoading(true);

      const response = await fetch(API_URL, {
        headers: getAuthHeaders()
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to load doctors");
      }

      setDoctors(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Fetch Doctors Error:", error);
      alert(error.message || "Doctors could not be loaded.");
    } finally {
      setLoading(false);
    }
  };

  // =====================================
  // FETCH PENDING DOCTORS
  // =====================================
  const fetchPendingDoctors = async () => {
    try {
      setLoadingPending(true);

      const response = await fetch(`${API_URL}/pending`, {
        headers: getAuthHeaders()
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to load pending doctors"
        );
      }

      setPendingDoctors(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Pending Doctors Error:", error);
      alert(error.message || "Could not load pending doctors.");
    } finally {
      setLoadingPending(false);
    }
  };

  // =====================================
  // LOAD DATA
  // =====================================
  useEffect(() => {
    fetchDoctors();
    fetchPendingDoctors();
  }, []);

  // =====================================
  // APPROVE DOCTOR
  // =====================================
  const handleApprove = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to approve this doctor?"
    );

    if (!confirmed) return;

    try {
      const response = await fetch(`${API_URL}/${id}/approve`, {
        method: "PUT",
        headers: getAuthHeaders()
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Doctor approval failed");
      }

      alert("Doctor approved successfully!");

      await fetchPendingDoctors();
      await fetchDoctors();
    } catch (error) {
      console.error("Approve Doctor Error:", error);
      alert(error.message || "Could not approve doctor.");
    }
  };

  // =====================================
  // FORM INPUT CHANGE
  // =====================================
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  // =====================================
  // REGISTER / UPDATE DOCTOR
  // =====================================
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const url = editingId
        ? `${API_URL}/${editingId}`
        : API_URL;

      const method = editingId ? "PUT" : "POST";
      const response = await fetch(url, {
        method,
        headers: getAuthHeaders(),
        body: JSON.stringify(form)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Operation failed");
      }

      alert(
        editingId
          ? "Doctor updated successfully!"
          : "Doctor registered successfully!"
      );

      setForm(emptyForm);
      setEditingId(null);

      await fetchDoctors();
    } catch (error) {
      console.error("Submit Doctor Error:", error);
      alert(error.message || "Server connection failed.");
    }
  };

  // =====================================
  // EDIT DOCTOR
  // =====================================
  const handleEdit = (doctor) => {
    setForm({
      full_name: doctor.full_name || "",
      gender: doctor.gender || "",
      specialization: doctor.specialization || "",
      department: doctor.department || "",
      phone: doctor.phone || "",
      email: doctor.email || "",
      address: doctor.address || ""
    });

    setEditingId(doctor.id);

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  };

  // =====================================
  // DELETE DOCTOR
  // =====================================
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this doctor?"
    );

    if (!confirmed) return;

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
        headers: getAuthHeaders()
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Delete failed");
      }

      alert("Doctor deleted successfully!");

      await fetchDoctors();
    } catch (error) {
      console.error("Delete Doctor Error:", error);
      alert(error.message || "Could not delete doctor.");
    }
  };

  // =====================================
  // SEARCH DOCTORS
  // =====================================
  const filteredDoctors = doctors.filter((doctor) =>
    [
      doctor.full_name,
      doctor.specialization,
      doctor.department,
      doctor.phone
    ].some((value) =>
      String(value || "")
        .toLowerCase()
        .includes(search.toLowerCase())
    )
  );

  // =====================================
  // UI
  // =====================================
  return (
    <div className="doctor-page">

      {/* HEADER */}
      <div className="doctor-header">
        <div>
          <Link to="/dashboard" className="doctor-back">
            <ArrowLeft size={18} />
            Back to Dashboard
          </Link>

          <h1>Doctor Management</h1>
          <p>Register and manage hospital doctors</p>
        </div>

        <div className="doctor-total">
          Total Doctors: <strong>{doctors.length}</strong>
        </div>
      </div>

      {/* ================================= */}
      {/* PENDING DOCTOR APPROVALS */}
      {/* ================================= */}
      <section className="doctor-list-card">

        <div className="doctor-list-heading">
          <h2>
            <Clock size={21} />
            Pending Doctor Approvals
          </h2>

          <span>
            Pending: {pendingDoctors.length}
          </span>
        </div>

        <div className="doctor-table-wrapper">
          <table className="doctor-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Full Name</th>
                <th>Email</th>
                <th>Specialization</th>
                <th>Department</th>
                <th>Phone</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {loadingPending ? (
                <tr>
                  <td colSpan="8" className="doctor-empty">
                    Loading pending doctors...
                  </td>
                </tr>
              ) : pendingDoctors.length > 0 ? (
                pendingDoctors.map((doctor, index) => (
                  <tr key={doctor.id}>
                    <td>{index + 1}</td>
                    <td>{doctor.full_name}</td>
                    <td>{doctor.email || "-"}</td>
                    <td>{doctor.specialization || "-"}</td>
                    <td>{doctor.department || "-"}</td>
                    <td>{doctor.phone || "-"}</td>

                    <td>
                      <span className="doctor-pending-status">
                        Pending
                      </span>
                    </td>

                    <td>
                      <button
                        type="button"
                        className="doctor-submit"
                        onClick={() => handleApprove(doctor.id)}
                      >
                        <CheckCircle size={16} />
                        Approve
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="8" className="doctor-empty">
                    No pending doctors found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* ================================= */}
      {/* REGISTER FORM */}
      {/* ================================= */}
      <section className="doctor-form-card">

        <h2>
          <UserPlus size={21} />
          {editingId ? "Update Doctor" : "Register New Doctor"}
        </h2>

        <form onSubmit={handleSubmit}>
          <div className="doctor-form-grid">

            <label>
              Full Name *
              <input
                name="full_name"
                value={form.full_name}
                onChange={handleChange}
                placeholder="Enter full name"
                required
              />
            </label>

            <label>
              Gender
              <select
                name="gender"
                value={form.gender}
                onChange={handleChange}
                required
              >
                <option value="">Select Gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
              </select>
            </label>

            <label>
              Specialization *
              <input
                name="specialization"
                value={form.specialization}
                onChange={handleChange}
                placeholder="e.g. Cardiologist"
                required
              />
            </label>

            <label>
              Department
              <input
                name="department"
                value={form.department}
                onChange={handleChange}
                placeholder="e.g. Cardiology"
                required
              />
            </label>

            <label>
              Phone
              <input
                name="phone"
                value={form.phone}
                onChange={handleChange}
                placeholder="Phone number"
                required
              />
            </label>

            <label>
              Email
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="doctor@email.com"
                required
              />
            </label>

            <label className="doctor-full-width">
              Address
              <input
                name="address"
                value={form.address}
                onChange={handleChange}
                placeholder="Enter address"
                required
              />
            </label>

          </div>
          <div className="doctor-form-actions">
            <button type="submit" className="doctor-submit">
              {editingId ? "Update Doctor" : "Register Doctor"}
            </button>

            {editingId && (
              <button
                type="button"
                className="doctor-cancel"
                onClick={() => {
                  setEditingId(null);
                  setForm(emptyForm);
                }}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </section>

      {/* ================================= */}
      {/* APPROVED DOCTORS LIST */}
      {/* ================================= */}
      <section className="doctor-list-card">

        <div className="doctor-list-heading">
          <h2>Approved Doctors List</h2>

          <div className="doctor-search">
            <Search size={18} />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search doctor..."
            />
          </div>
        </div>

        <div className="doctor-table-wrapper">
          <table className="doctor-table">

            <thead>
              <tr>
                <th>#</th>
                <th>Full Name</th>
                <th>Specialization</th>
                <th>Department</th>
                <th>Phone</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6" className="doctor-empty">
                    Loading doctors...
                  </td>
                </tr>
              ) : filteredDoctors.length > 0 ? (
                filteredDoctors.map((doctor, index) => (
                  <tr key={doctor.id}>
                    <td>{index + 1}</td>
                    <td>{doctor.full_name}</td>
                    <td>{doctor.specialization}</td>
                    <td>{doctor.department || "-"}</td>
                    <td>{doctor.phone || "-"}</td>

                    <td>
                      <div className="doctor-actions">

                        <button
                          type="button"
                          title="View"
                          onClick={() => setSelectedDoctor(doctor)}
                        >
                          <Eye size={17} />
                        </button>

                        <button
                          type="button"
                          title="Edit"
                          onClick={() => handleEdit(doctor)}
                        >
                          <Edit size={17} />
                        </button>

                        <button
                          type="button"
                          title="Delete"
                          className="doctor-delete"
                          onClick={() => handleDelete(doctor.id)}
                        >
                          <Trash2 size={17} />
                        </button>

                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="doctor-empty">
                    No doctors found.
                  </td>
                </tr>
              )}
            </tbody>

          </table>
        </div>
      </section>

      {/* ================================= */}
      {/* DOCTOR DETAILS MODAL */}
      {/* ================================= */}
      {selectedDoctor && (
        <div className="doctor-modal-overlay">

          <div className="doctor-modal">

            <button
              type="button"
              className="doctor-modal-close"
              onClick={() => setSelectedDoctor(null)}
            >
              <X size={20} />
            </button>

            <h2>Doctor Details</h2>
            {[
              ["Full Name", selectedDoctor.full_name],
              ["Gender", selectedDoctor.gender],
              ["Specialization", selectedDoctor.specialization],
              ["Department", selectedDoctor.department],
              ["Phone", selectedDoctor.phone],
              ["Email", selectedDoctor.email],
              ["Address", selectedDoctor.address]
            ].map(([label, value]) => (
              <p key={label}>
                <strong>{label}:</strong> {value || "-"}
              </p>
            ))}

          </div>
        </div>
      )}

    </div>
  );
}
