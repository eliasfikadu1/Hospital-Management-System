import { useEffect, useState } from "react";
import "./MedicalRecordsPage.css";

const API_URL = "/api";
const getAuthHeaders = () => {
  const token = localStorage.getItem("token");

  return {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json"
  };
};

function MedicalRecordsPage() {
  const [records, setRecords] = useState([]);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);

  const emptyForm = {
    patient_id: "",
    doctor_id: "",
    diagnosis: "",
    symptoms: "",
    treatment: "",
    prescription: "",
    record_date: ""
  };

  const [form, setForm] = useState(emptyForm);

  // LOAD DATA
  const loadData = async () => {
  try {
    setLoading(true);

    const headers = getAuthHeaders();

    const [recordsRes, patientsRes, doctorsRes] =
      await Promise.all([
        fetch(`${API_URL}/medical-records`, { headers }),
        fetch(`${API_URL}/patients`, { headers }),
        fetch(`${API_URL}/doctors`, { headers })
      ]);

    if (!recordsRes.ok || !patientsRes.ok || !doctorsRes.ok) {
      throw new Error("Failed to load data");
    }

    const recordsData = await recordsRes.json();
    const patientsData = await patientsRes.json();
    const doctorsData = await doctorsRes.json();

    setRecords(Array.isArray(recordsData) ? recordsData : []);
    setPatients(Array.isArray(patientsData) ? patientsData : []);
    setDoctors(Array.isArray(doctorsData) ? doctorsData : []);

  } catch (error) {
    console.error("Loading error:", error);
    alert("Could not load medical records data.");
  } finally {
    setLoading(false);
  }
};

  useEffect(() => {
    loadData();
  }, []);

  // HANDLE INPUT
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  // SAVE / UPDATE
  const handleSubmit = async (e) => {
    e.preventDefault();

    const url = editingId
      ? `${API_URL}/medical-records/${editingId}`
      : `${API_URL}/medical-records`;

    try {
      const response = await fetch(url, {
        method: editingId ? "PUT" : "POST",
       headers: getAuthHeaders(),
        body: JSON.stringify(form)
      });

      if (!response.ok) {
        throw new Error("Failed to save medical record");
      }

      alert(
        editingId
          ? "Record updated successfully!"
          : "Record added successfully!"
      );

      setForm(emptyForm);
      setEditingId(null);

      await loadData();

    } catch (error) {
      console.error("Save error:", error);
      alert("Could not save medical record.");
    }
  };

  // EDIT RECORD
  const handleEdit = (record) => {
    setEditingId(record.id);

    setForm({
      patient_id: String(record.patient_id ?? ""),
      doctor_id: String(record.doctor_id ?? ""),
      diagnosis: record.diagnosis || "",
      symptoms: record.symptoms || "",
      treatment: record.treatment || "",
      prescription: record.prescription || "",
      record_date: record.record_date
        ? String(record.record_date).slice(0, 10)
        : ""
    });

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  };

  // DELETE RECORD
  const handleDelete = async (id) => {
  if (!window.confirm("Are you sure you want to delete this record?")) {
    return;
  }

  try {
    const response = await fetch(
      `${API_URL}/medical-records/${id}`,
      {
        method: "DELETE",
        headers: getAuthHeaders()
      }
    );

    if (!response.ok) {
      throw new Error("Delete failed");
    }

    alert("Record deleted successfully!");

    await loadData();

  } catch (error) {
    console.error("Delete error:", error);
    alert("Could not delete record.");
  }
};

  // RESET FORM
  const resetForm = () => {
    setEditingId(null);
    setForm(emptyForm);
  };

  return (
    <div className="medical-record-page">

      {/* HEADER */}
      <div className="medical-record-header">
        <div>
          <h1>Medical Records</h1>
          <p>Manage patient medical history and treatment records.</p>
        </div>
        <span className="record-count">
          Total Records: {records.length}
        </span>
      </div>

      {/* FORM */}
      <form
        className="medical-record-form"
        onSubmit={handleSubmit}
      >
        <h2>
          {editingId ? "Update Medical Record" : "Add Medical Record"}
        </h2>

        <div className="medical-record-grid">

          {/* PATIENT */}
          <div>
            <label>Patient</label>

            <select
              name="patient_id"
              value={form.patient_id}
              onChange={handleChange}
              required
            >
              <option value="">Select Patient</option>

              {patients.map((patient) => (
                <option key={patient.id} value={patient.id}>
                  {patient.full_name}
                </option>
              ))}
            </select>
          </div>

          {/* DOCTOR */}
          <div>
            <label>Doctor</label>

            <select
              name="doctor_id"
              value={form.doctor_id}
              onChange={handleChange}
              required
            >
              <option value="">Select Doctor</option>

              {doctors.map((doctor) => (
                <option key={doctor.id} value={doctor.id}>
                  {doctor.full_name || doctor.name}
                </option>
              ))}
            </select>
          </div>

          {/* DATE */}
          <div>
            <label>Record Date</label>

            <input
              type="date"
              name="record_date"
              value={form.record_date}
              onChange={handleChange}
              required
            />
          </div>

          {/* DIAGNOSIS */}
          <div>
            <label>Diagnosis</label>

            <input
              type="text"
              name="diagnosis"
              placeholder="Enter diagnosis"
              value={form.diagnosis}
              onChange={handleChange}
              required
            />
          </div>

          {/* SYMPTOMS */}
          <div>
            <label>Symptoms</label>

            <textarea
              name="symptoms"
              placeholder="Enter symptoms"
              value={form.symptoms}
              onChange={handleChange}
            />
          </div>

          {/* TREATMENT */}
          <div>
            <label>Treatment</label>

            <textarea
              name="treatment"
              placeholder="Enter treatment"
              value={form.treatment}
              onChange={handleChange}
            />
          </div>

          {/* PRESCRIPTION */}
          <div className="record-full-width">
            <label>Prescription</label>

            <textarea
              name="prescription"
              placeholder="Enter prescription"
              value={form.prescription}
              onChange={handleChange}
            />
          </div>

        </div>

        {/* BUTTONS */}
        <div className="record-actions">

          <button type="submit">
            {editingId ? "Update Record" : "Save Record"}
          </button>

          {editingId && (
            <button
              type="button"
              className="cancel-record"
              onClick={resetForm}
            >
              Cancel
            </button>
          )}

        </div>
      </form>

      {/* TABLE */}
      <div className="medical-record-table">

        <h2>Medical History</h2>

        <div className="record-table-scroll">
          <table>

            <thead>
              <tr>
                <th>ID</th>
                <th>Patient</th>
                <th>Doctor</th>
                <th>Diagnosis</th>
                <th>Date</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
                {loading ? (
                <tr>
                  <td colSpan="6">Loading records...</td>
                </tr>
              ) : records.length === 0 ? (
                <tr>
                  <td colSpan="6">No medical records found.</td>
                </tr>
              ) : (
                records.map((record) => (
                  <tr key={record.id}>
                    <td>{record.id}</td>
                    <td>{record.patient_name || "N/A"}</td>
                    <td>{record.doctor_name || "N/A"}</td>
                    <td>{record.diagnosis}</td>
                    <td>
                      {record.record_date
                        ? String(record.record_date).slice(0, 10)
                        : "N/A"}
                    </td>

                    <td>
                      <button
                        type="button"
                        className="edit-record"
                        onClick={() => handleEdit(record)}
                      >
                        Edit
                      </button>

                      <button
                        type="button"
                        className="delete-record"
                        onClick={() => handleDelete(record.id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}

            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}

export default MedicalRecordsPage;