import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "./PatientPage.css";

const API_URL = "/api/patients";

function PatientPage() {
  const [patients, setPatients] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [selectedPatient, setSelectedPatient] = useState(null);

  const emptyForm = {
    full_name: "",
    gender: "",
    age: "",
    phone: "",
    address: ""
  };

  const [form, setForm] = useState(emptyForm);

  // Fetch Patients
  const fetchPatients = async () => {
  try {
    setLoading(true);

    const token = localStorage.getItem("token");

    const response = await fetch(API_URL, {
      headers: {
        Authorization: `Bearer ${token}
      `}
    });

    if (!response.ok) {
      throw new Error("Failed to load patients");
    }

    const data = await response.json();
    setPatients(data);

  } catch (error) {
    setMessage(error.message);
  } finally {
    setLoading(false);
  }
};

  useEffect(() => {
    fetchPatients();
  }, []);

  // Form Input
  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  // Register / Update Patient
  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    try {
      const url = editingId
        ? `${API_URL}/${editingId}`
        : API_URL;

      const response = await fetch(url, {
        method: editingId ? "PUT" : "POST",
       headers: {
  "Content-Type": "application/json",
  Authorization: `Bearer ${localStorage.getItem("token")}`
},
        body: JSON.stringify({
          ...form,
          age: form.age ? Number(form.age) : null
        })
      });

     const contentType = response.headers.get("content-type");

if (!contentType?.includes("application/json")) {
  throw new Error("Backend did not return JSON");
}

const data = await response.json();

if (!response.ok) {
  throw new Error(data.message || "Operation failed");
}
      setMessage(
        editingId
          ? "Patient updated successfully!"
          : "Patient registered successfully!"
      );

      setForm(emptyForm);
      setEditingId(null);
      fetchPatients();

    } catch (error) {
      setMessage(error.message);
    }
  };

  // Edit Patient
  const handleEdit = (patient) => {
    setEditingId(patient.id);

    setForm({
      full_name: patient.full_name || "",
      gender: patient.gender || "",
      age: patient.age ?? "",
      phone: patient.phone || "",
      address: patient.address || ""
    });

    setMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Cancel Edit
  const cancelEdit = () => {
    setEditingId(null);
    setForm(emptyForm);
    setMessage("");
  };

  // Delete Patient
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this patient?"
    );

    if (!confirmed) return;

    try {
     const response = await fetch(`${API_URL}/${id}`, {
  method: "DELETE",
  headers: {
    Authorization: `Bearer ${localStorage.getItem("token")}`
  }
});
    const contentType = response.headers.get("content-type");

if (!contentType?.includes("application/json")) {
  throw new Error("Patients API did not return JSON");
}

const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Delete failed");
      }

      setMessage("Patient deleted successfully!");
      fetchPatients();

    } catch (error) {
      setMessage(error.message);
    }
  };

  // Search by Name or Phone
  const filteredPatients = patients.filter((patient) =>
    `${patient.full_name || ""} ${patient.phone || ""}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div className="patient-page">

      <header className="patient-header">
        <div>
          <h1>Patient Management</h1>
          <p>Register and manage hospital patients</p>
        </div>

        <Link to="/dashboard" className="back-btn">
          Back to Dashboard
        </Link>
      </header>

      {message && (
        <div className="patient-message">{message}</div>
      )}

      {/* REGISTER / EDIT FORM */}
      <section className="patient-card">
        <h2>
          {editingId ? "Edit Patient" : "Register New Patient"}
        </h2>

        <form onSubmit={handleSubmit}>
          <div className="patient-form-grid">
            <div>
              <label>Full Name</label>
              <input
                name="full_name"
                value={form.full_name}
                onChange={handleChange}
                placeholder="Enter patient name"
                required
              />
            </div>

            <div>
              <label>Gender</label>
              <select
                name="gender"
                value={form.gender}
                onChange={handleChange}
              >
                <option value="">Select Gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
              </select>
            </div>

            <div>
              <label>Age</label>
              <input
                type="number"
                name="age"
                value={form.age}
                onChange={handleChange}
                placeholder="Enter age"
                min="0"
              />
            </div>

            <div>
              <label>Phone Number</label>
              <input
                name="phone"
                value={form.phone}
                onChange={handleChange}
                placeholder="Enter phone number"
              />
            </div>

            <div className="full-width">
              <label>Address</label>
              <input
                name="address"
                value={form.address}
                onChange={handleChange}
                placeholder="Enter address"
              />
            </div>

          </div>

          <button type="submit" className="save-patient-btn">
            {editingId ? "Update Patient" : "Register Patient"}
          </button>

          {editingId && (
            <button
              type="button"
              className="cancel-edit-btn"
              onClick={cancelEdit}
            >
              Cancel
            </button>
          )}
        </form>
      </section>

      {/* PATIENT LIST */}
      <section className="patient-card">

        <div className="patient-list-header">
          <h2>Patient List ({filteredPatients.length})</h2>

          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name or phone..."
          />
        </div>

        {loading ? (
          <p>Loading patients...</p>
        ) : (
          <div className="patient-table-wrapper">

            <table className="patient-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Full Name</th>
                  <th>Gender</th>
                  <th>Age</th>
                  <th>Phone</th>
                  <th>Address</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredPatients.map((patient) => (
                  <tr key={patient.id}>
                    <td>{patient.id}</td>
                    <td>{patient.full_name}</td>
                    <td>{patient.gender}</td>
                    <td>{patient.age}</td>
                    <td>{patient.phone}</td>
                    <td>{patient.address}</td>

                    <td className="patient-actions">
                      <button
                        type="button"
                        onClick={() => setSelectedPatient(patient)}
                        className="view-btn"
                      >
                        View
                      </button>

                      <button
                        type="button"
                        onClick={() => handleEdit(patient)}
                        className="edit-btn"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(patient.id)}
                        className="delete-btn"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}

                {filteredPatients.length === 0 && (
                  <tr>
                    <td colSpan="7">No patients found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* VIEW PATIENT DETAILS */}
      {selectedPatient && (
        <div className="patient-modal">
          <div className="patient-modal-content">
            <h2>Patient Details</h2>

            <p><strong>ID:</strong> {selectedPatient.id}</p>
            <p><strong>Name:</strong> {selectedPatient.full_name}</p>
            <p><strong>Gender:</strong> {selectedPatient.gender}</p>
            <p><strong>Age:</strong> {selectedPatient.age}</p>
            <p><strong>Phone:</strong> {selectedPatient.phone}</p>
            <p><strong>Address:</strong> {selectedPatient.address}</p>

            <button
              onClick={() => setSelectedPatient(null)}
              className="close-modal-btn"
            >
              Close
            </button>
          </div>
        </div>
      )}

    </div>
  );
}

export default PatientPage;