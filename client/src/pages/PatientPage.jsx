import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "./PatientPage.css";

const API_URL = "/api/patients";

function PatientPage() {
  let user = null;

  try {
    user = JSON.parse(localStorage.getItem("user") || "null");
  } catch {
    user = null;
  }

  const isAdmin = user?.role?.toLowerCase() === "admin";
  const isPatient = user?.role?.toLowerCase() === "patient";

  const [patients, setPatients] = useState([]);
  const [availableUsers, setAvailableUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [selectedPatient, setSelectedPatient] = useState(null);

  const emptyForm = {
    user_id: "",
    full_name: "",
    gender: "",
    age: "",
    phone: "",
    address: ""
  };

  const [form, setForm] = useState(emptyForm);

  // FETCH PATIENTS
  const fetchPatients = async () => {
    try {
      setLoading(true);

      const response = await fetch(API_URL, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`
        }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to load patients");
      }

      setPatients(data);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  // FETCH AVAILABLE PATIENT ACCOUNTS
  const fetchAvailableUsers = async () => {
    if (!isAdmin) return;

    try {
      const response = await fetch(
        `${API_URL}/available-users`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to load accounts");
      }

      setAvailableUsers(data);
    } catch (error) {
      setMessage(error.message);
    }
  };

  useEffect(() => {
    fetchPatients();

    if (isAdmin) {
      fetchAvailableUsers();
    }
  }, []);

  // INPUT CHANGE
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  // REGISTER / UPDATE PATIENT
  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    try {
      if (!editingId && !form.user_id) {
        throw new Error("Please select a patient account");
      }

      const url = editingId
        ? `${API_URL}/${editingId}`
        : API_URL;

      const payload = {
        ...form,
        age: Number(form.age)
      };

      if (editingId) {
        delete payload.user_id;
      }

      const response = await fetch(url, {
        method: editingId ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}
        `},
        body: JSON.stringify(payload)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Operation failed");
      }

      setMessage(data.message || "Operation successful");
      setForm(emptyForm);
      setEditingId(null);
      setSelectedPatient(null);

      await fetchPatients();
      await fetchAvailableUsers();

    } catch (error) {
      setMessage(error.message);
    }
  };

  // EDIT PATIENT
  const handleEdit = (patient) => {
    if (!isAdmin) return;

    setEditingId(patient.id);

    setForm({
      user_id: "",
      full_name: patient.full_name || "",
      gender: patient.gender || "",
      age: patient.age ?? "",
      phone: patient.phone || "",
      address: patient.address || ""
    });

    setMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // CANCEL EDIT
  const cancelEdit = () => {
    setEditingId(null);
    setForm(emptyForm);
    setMessage("");
  };

  // DELETE PATIENT
  const handleDelete = async (id) => {
    if (!isAdmin) return;
    const confirmed = window.confirm(
      "Are you sure you want to delete this patient?"
    );

    if (!confirmed) return;

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}
        `}
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Delete failed");
      }

      setMessage(data.message || "Patient deleted successfully");

      await fetchPatients();
      await fetchAvailableUsers();

    } catch (error) {
      setMessage(error.message);
    }
  };

  // SEARCH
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

        <Link
          to={isPatient ? "/patient/dashboard" : "/dashboard"}
          className="back-btn"
        >
          Back to Dashboard
        </Link>
      </header>

      {message && (
        <div className="patient-message">
          {message}
        </div>
      )}

      {/* ADMIN FORM */}
      {isAdmin && (
        <section className="patient-card">

          <h2>
            {editingId ? "Edit Patient" : "Register New Patient"}
          </h2>

          <form onSubmit={handleSubmit}>
            <div className="patient-form-grid">

              {!editingId && (
                <div className="full-width">
                  <label>Select Patient Account</label>

                  <select
                    name="user_id"
                    value={form.user_id}
                    onChange={handleChange}
                    required
                  >
                    <option value="">
                      Select registered patient account
                    </option>

                    {availableUsers.map((account) => (
                      <option key={account.id} value={account.id}>
                        {account.full_name} - {account.email}
                      </option>
                    ))}
                  </select>

                  {availableUsers.length === 0 && (
                    <small>
                      No unlinked patient accounts available.
                    </small>
                  )}
                </div>
              )}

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
                  required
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
                  required
                />
              </div>

              <div>
                <label>Phone Number</label>
                <input
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="Enter phone number"
                  required
                />
              </div>
              <div className="full-width">
                <label>Address</label>
                <input
                  name="address"
                  value={form.address}
                  onChange={handleChange}
                  placeholder="Enter address"
                  required
                />
              </div>

            </div>

            <button type="submit" className="save-patient-btn">
              {editingId ? "Update Patient" : "Register Patient"}
            </button>

            {editingId && (
              <button
                type="button"
                onClick={cancelEdit}
                className="close-modal-btn"
              >
                Cancel
              </button>
            )}
          </form>
        </section>
      )}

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

                      {isAdmin && (
                        <>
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
                        </>
                      )}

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

      {/* VIEW DETAILS */}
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