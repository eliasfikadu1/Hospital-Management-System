import { useEffect, useState } from "react";
import "./prescriptionsPage.css";

const API_URL = "/api";

const emptyForm = {
  patient_id: "",
  doctor_id: "",
  medicine_name: "",
  dosage: "",
  frequency: "",
  duration: "",
  instructions: "",
};

function PrescriptionsPage() {
  const [prescriptions, setPrescriptions] = useState([]);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const token = localStorage.getItem("token");

  let user = {};

  try {
    user = JSON.parse(localStorage.getItem("user") || "{}");
  } catch {
    user = {};
  }

  const isAdmin = user.role === "admin";
  const isDoctor = user.role === "doctor";
  const canAdd = isAdmin || isDoctor;

  const authHeaders = {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  };

  // LOAD PRESCRIPTIONS
  const loadPrescriptions = async () => {
    try {
      setLoading(true);

      const response = await fetch(`${API_URL}/prescriptions`, {
        headers: authHeaders,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to load prescriptions"
        );
      }

      setPrescriptions(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Prescription Loading Error:", error);
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  // LOAD PATIENTS AND DOCTORS
  const loadOptions = async () => {
    if (!canAdd) return;

    try {
      const [patientRes, doctorRes] = await Promise.all([
        fetch(`${API_URL}/patients`, {
          headers: authHeaders,
        }),
        fetch(`${API_URL}/doctors`, {
          headers: authHeaders,
        }),
      ]);

      const patientData = await patientRes.json();
      const doctorData = await doctorRes.json();

      if (!patientRes.ok || !doctorRes.ok) {
        throw new Error(
          patientData.message ||
          doctorData.message ||
          "Failed to load patients or doctors"
        );
      }

      const patientList = Array.isArray(patientData)
        ? patientData
        : [];

      const doctorList = Array.isArray(doctorData)
        ? doctorData
        : [];

      setPatients(patientList);
      setDoctors(doctorList);

      // AUTO SELECT LOGGED-IN DOCTOR
      if (isDoctor) {
        const myDoctor = doctorList.find(
          (doctor) =>
            String(doctor.user_id) === String(user.id)
        );

        if (myDoctor) {
          setForm((prev) => ({
            ...prev,
            doctor_id: String(
              myDoctor.doctor_id ?? myDoctor.id
            ),
          }));
        }
      }
    } catch (error) {
      console.error("Options Loading Error:", error);
      alert(error.message);
    }
  };

  // INITIAL LOAD
  useEffect(() => {
    if (!token) {
      alert("Please login first.");
      return;
    }

    loadPrescriptions();
    loadOptions();
  }, []);

  // INPUT CHANGE
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // ADD PRESCRIPTION
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!canAdd) {
      alert("You are not allowed to add prescriptions.");
      return;
    }

    if (!form.patient_id || !form.doctor_id) {
      alert("Please select patient and doctor.");
      return;
    }

    try {
      setSaving(true);

      const response = await fetch(`${API_URL}/prescriptions`, {
        method: "POST",
        headers: authHeaders,
        body: JSON.stringify({
          ...form,
          patient_id: Number(form.patient_id),
          doctor_id: Number(form.doctor_id),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to add prescription"
        );
      }
      alert(data.message || "Prescription added successfully!");

      setForm({
        ...emptyForm,
        doctor_id: isDoctor ? form.doctor_id : "",
      });

      await loadPrescriptions();
    } catch (error) {
      console.error("Add Prescription Error:", error);
      alert(error.message);
    } finally {
      setSaving(false);
    }
  };

  // DELETE PRESCRIPTION - ADMIN ONLY
  const handleDelete = async (id) => {
    if (!isAdmin) return;

    if (!window.confirm("Delete this prescription?")) return;

    try {
      const response = await fetch(
        `${API_URL}/prescriptions/${id}`,
        {
          method: "DELETE",
          headers: authHeaders,
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Delete failed");
      }

      alert(data.message || "Prescription deleted successfully!");

      await loadPrescriptions();
    } catch (error) {
      console.error("Delete Prescription Error:", error);
      alert(error.message);
    }
  };

  return (
    <div className="prescription-page">

      <h1>Prescription Management</h1>
      <p>Manage patient medicine prescriptions</p>

      {/* ADD PRESCRIPTION FORM */}
      {canAdd && (
        <form
          className="prescription-form"
          onSubmit={handleSubmit}
        >
          <h2>Add New Prescription</h2>

          <label>Patient</label>

          <select
            name="patient_id"
            value={form.patient_id}
            onChange={handleChange}
            required
          >
            <option value="">Select Patient</option>

            {patients.map((patient) => {
              const id = patient.patient_id ?? patient.id;

              return (
                <option key={id} value={id}>
                  {patient.full_name ||
                    patient.name ||
                    `Patient ${id}`}
                </option>
              );
            })}
          </select>

          <label>Doctor</label>

          <select
            name="doctor_id"
            value={form.doctor_id}
            onChange={handleChange}
            required
            disabled={isDoctor}
          >
            <option value="">Select Doctor</option>

            {doctors.map((doctor) => {
              const id = doctor.doctor_id ?? doctor.id;

              return (
                <option key={id} value={id}>
                  {doctor.full_name ||
                    doctor.name ||
                    `Doctor ${id}`}
                </option>
              );
            })}
          </select>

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

          <button type="submit" disabled={saving}>
            {saving ? "Saving..." : "Add Prescription"}
          </button>
        </form>
      )}

      {/* PRESCRIPTION TABLE */}
      <div className="prescription-table">

        <h2>Prescription List</h2>
        {loading ? (
          <p>Loading prescriptions...</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Patient</th>
                <th>Doctor</th>
                <th>Medicine</th>
                <th>Dosage</th>
                <th>Frequency</th>
                <th>Duration</th>
                {isAdmin && <th>Action</th>}
              </tr>
            </thead>

            <tbody>
              {prescriptions.length === 0 ? (
                <tr>
                  <td colSpan={isAdmin ? 8 : 7}>
                    No prescriptions found
                  </td>
                </tr>
              ) : (
                prescriptions.map((prescription) => {
                  const id =
                    prescription.prescriptions_id ??
                    prescription.id;

                  return (
                    <tr key={id}>
                      <td>{id}</td>

                      <td>
                        {prescription.patient_name ||
                          prescription.patient_id}
                      </td>

                      <td>
                        {prescription.doctor_name ||
                          prescription.doctor_id}
                      </td>

                      <td>{prescription.medicine_name}</td>
                      <td>{prescription.dosage}</td>
                      <td>{prescription.frequency}</td>
                      <td>{prescription.duration}</td>

                      {isAdmin && (
                        <td>
                          <button
                            type="button"
                            className="delete-btn"
                            onClick={() => handleDelete(id)}
                          >
                            Delete
                          </button>
                        </td>
                      )}
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export default PrescriptionsPage;