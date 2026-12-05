import { useEffect, useState } from "react";
import "./PrescriptionsPage.css";

const API_URL = "http://localhost:5000/api";

const emptyForm = {
  patient_id: "",
  doctor_id: "",
  medicine_name: "",
  dosage: "",
  frequency: "",
  duration: "",
  instructions: ""
};

function PrescriptionsPage() {
  const [prescriptions, setPrescriptions] = useState([]);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(false);

  // HANDLE INPUT CHANGE
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  // LOAD ALL DATA
  const loadData = async () => {
    try {
      setLoading(true);

      const [paRes, dRes, pRes] = await Promise.all([
        fetch(`${API_URL}/patients`),
        fetch(`${API_URL}/doctors`),
        fetch(`${API_URL}/prescriptions`)
      ]);

      if (!paRes.ok || !dRes.ok || !pRes.ok) {
        throw new Error("Failed to load API data");
      }

      const paData = await paRes.json();
      const dData = await dRes.json();
      const pData = await pRes.json();

      console.log("PATIENTS:", paData);
      console.log("DOCTORS:", dData);
      console.log("PRESCRIPTIONS:", pData);

      setPatients(Array.isArray(paData) ? paData : []);
      setDoctors(Array.isArray(dData) ? dData : []);
      setPrescriptions(Array.isArray(pData) ? pData : []);

    } catch (error) {
      console.error("Loading Error:", error);
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  // LOAD DATA WHEN PAGE OPENS
  useEffect(() => {
    loadData();
  }, []);

  // SAVE PRESCRIPTION
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const response = await fetch(
        `${API_URL}/prescriptions`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            ...form,
            patient_id: Number(form.patient_id),
            doctor_id: Number(form.doctor_id)
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to save prescription"
        );
      }

      alert("Prescription added successfully!");

      setForm(emptyForm);
      await loadData();

    } catch (error) {
      console.error("Save Error:", error);
      alert(error.message);
    }
  };

  // DELETE PRESCRIPTION
  const handleDelete = async (id) => {
    if (!window.confirm("Delete this prescription?")) return;

    try {
      const response = await fetch(
        `${API_URL}/prescriptions/${id}`,
        {
          method: "DELETE"
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Delete failed"
        );
      }

      alert("Prescription deleted successfully!");

      await loadData();

    } catch (error) {
      console.error("Delete Error:", error);
      alert(error.message);
    }
  };

  return (
    <div className="prescription-page">

      <h1>Prescription Management</h1>
      <p>Manage patient medicine prescriptions</p>

      {/* ADD PRESCRIPTION FORM */}

      <form
        className="prescription-form"
        onSubmit={handleSubmit}
      >
        <h2>Add New Prescription</h2>

        {/* PATIENT SELECT */}

        <label>Patient</label>

        <select
          name="patient_id"
          value={form.patient_id}
          onChange={handleChange}
          required
        >
          <option value="">Select Patient</option>

          {patients.map((p) => {
            const id = p.patient_id ?? p.id;

            return (
              <option key={id} value={id}>
                {p.full_name || p.name || `Patient ${id}`}
              </option>
            );
          })}
        </select>

        {/* DOCTOR SELECT */}

        <label>Doctor</label>
        <select
          name="doctor_id"
          value={form.doctor_id}
          onChange={handleChange}
          required
        >
          <option value="">Select Doctor</option>

          {doctors.map((d) => {
            const id = d.doctor_id ?? d.id;

            return (
              <option key={id} value={id}>
                {d.full_name || d.name || `Doctor ${id}`}
              </option>
            );
          })}
        </select>

        {/* MEDICINE DETAILS */}

        <input
          type="text"
          name="medicine_name"
          placeholder="Medicine Name"
          value={form.medicine_name}
          onChange={handleChange}
          required
        />

        <input
          type="text"
          name="dosage"
          placeholder="Dosage (e.g. 500mg)"
          value={form.dosage}
          onChange={handleChange}
          required
        />

        <input
          type="text"
          name="frequency"
          placeholder="Frequency (e.g. 2 times daily)"
          value={form.frequency}
          onChange={handleChange}
          required
        />

        <input
          type="text"
          name="duration"
          placeholder="Duration (e.g. 7 days)"
          value={form.duration}
          onChange={handleChange}
          required
        />

        <textarea
          name="instructions"
          placeholder="Instructions"
          value={form.instructions}
          onChange={handleChange}
        />

        <button type="submit">
          Add Prescription
        </button>

      </form>

      {/* PRESCRIPTION TABLE */}

      <div className="prescription-table">

        <h2>Prescription List</h2>

        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Medicine</th>
              <th>Dosage</th>
              <th>Frequency</th>
              <th>Duration</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>

            {loading ? (
              <tr>
                <td colSpan="6">Loading...</td>
              </tr>
            ) : prescriptions.length === 0 ? (
              <tr>
                <td colSpan="6">
                  No prescriptions found
                </td>
              </tr>
            ) : (
              prescriptions.map((p) => {
                const id = p.prescriptions_id ?? p.id;

                return (
                  <tr key={id}>
                    <td>{id}</td>
                    <td>{p.medicine_name}</td>
                    <td>{p.dosage}</td>
                    <td>{p.frequency}</td>
                    <td>{p.duration}</td>
                    <td>
                      <button
                        type="button"
                        className="delete-btn"
                        onClick={() => handleDelete(id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                );
              })
            )}

          </tbody>
        </table>

      </div>

    </div>
  );
}

export default PrescriptionsPage;
