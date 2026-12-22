import { useEffect, useState } from "react";
import "./AppointmentPage.css";

const API_URL = "/api/appointments";

function AppointmentPage() {
  const [appointments, setAppointments] = useState([]);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);

  const token = localStorage.getItem("token");

  let user = {};
  try {
    user = JSON.parse(localStorage.getItem("user") || "{}");
  } catch {
    user = {};
  }

  const isAdmin = user.role === "admin";

  const authHeaders = {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  };

  const emptyForm = {
    patient_id: "",
    doctor_id: "",
    appointment_date: "",
    appointment_time: "",
    reason: "",
    status: "Pending",
  };

  const [form, setForm] = useState(emptyForm);

  // FETCH APPOINTMENTS
  const fetchAppointments = async () => {
    try {
      setLoading(true);

      const response = await fetch(API_URL, {
        headers: authHeaders,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to load appointments");
      }

      setAppointments(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Appointments Error:", error);
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  // FETCH PATIENTS AND DOCTORS (ADMIN ONLY)
  const fetchOptions = async () => {
    if (!isAdmin) return;

    try {
      const [patientRes, doctorRes] = await Promise.all([
        fetch("/api/patients", { headers: authHeaders }),
        fetch("/api/doctors", { headers: authHeaders }),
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

      setPatients(Array.isArray(patientData) ? patientData : []);
      setDoctors(Array.isArray(doctorData) ? doctorData : []);
    } catch (error) {
      console.error("Options Error:", error);
      alert(error.message);
    }
  };

  useEffect(() => {
    if (!token) {
      alert("Please login first.");
      return;
    }

    fetchAppointments();
    fetchOptions();
  }, []);

  // FORM INPUT
  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  // CREATE / UPDATE APPOINTMENT
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!isAdmin) {
      alert("Only admin can manage appointments.");
      return;
    }

    try {
      const response = await fetch(
        editingId ? `${API_URL}/${editingId}` : API_URL,
        {
          method: editingId ? "PUT" : "POST",
          headers: authHeaders,
          body: JSON.stringify(form),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to save appointment");
      }

      alert(data.message || (
        editingId ? "Appointment Updated!" : "Appointment Booked!"
      ));

      setForm(emptyForm);
      setEditingId(null);

      await fetchAppointments();
    } catch (error) {
      console.error("Save Appointment Error:", error);
      alert(error.message);
    }
  };

  // EDIT APPOINTMENT
  const handleEdit = (item) => {
    if (!isAdmin) return;

    setForm({
      patient_id: String(item.patient_id),
      doctor_id: String(item.doctor_id),
      appointment_date: item.appointment_date
        ? String(item.appointment_date).slice(0, 10)
        : "",
      appointment_time: item.appointment_time
        ? String(item.appointment_time).slice(0, 5)
        : "",
      reason: item.reason || "",
      status: item.status || "Pending",
    });

    setEditingId(item.id);
  };
// DELETE APPOINTMENT
  const handleDelete = async (id) => {
    if (!isAdmin) return;

    if (!window.confirm("Delete this appointment?")) return;

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
        headers: authHeaders,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Delete failed");
      }

      alert(data.message || "Appointment deleted successfully");

      await fetchAppointments();
    } catch (error) {
      console.error("Delete Error:", error);
      alert(error.message);
    }
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm(emptyForm);
  };

  return (
    <div className="appointment-page">

      <header className="appointment-header">
        <div>
          <h1>Appointments Management</h1>
          <p>Book and manage patient appointments</p>
        </div>

        <h3>Total: {appointments.length}</h3>
      </header>

      {/* ADMIN FORM */}
      {isAdmin && (
        <section className="appointment-card">
          <h2>
            {editingId ? "Edit Appointment" : "Book Appointment"}
          </h2>

          <form onSubmit={handleSubmit}>
            <select
              name="patient_id"
              value={form.patient_id}
              onChange={handleChange}
              required
            >
              <option value="">Select Patient</option>

              {patients.map((patient) => (
                <option key={patient.id} value={patient.id}>
                  {patient.full_name || patient.name}
                </option>
              ))}
            </select>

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

            <input
              type="date"
              name="appointment_date"
              value={form.appointment_date}
              onChange={handleChange}
              required
            />

            <input
              type="time"
              name="appointment_time"
              value={form.appointment_time}
              onChange={handleChange}
              required
            />

            <input
              name="reason"
              placeholder="Appointment Reason"
              value={form.reason}
              onChange={handleChange}
              required
            />

            <select
              name="status"
              value={form.status}
              onChange={handleChange}
            >
              <option value="Pending">Pending</option>
              <option value="Confirmed">Confirmed</option>
              <option value="Completed">Completed</option>
              <option value="Cancelled">Cancelled</option>
            </select>

            <button type="submit">
              {editingId ? "Update Appointment" : "Book Appointment"}
            </button>

            {editingId && (
              <button type="button" onClick={cancelEdit}>
                Cancel
              </button>
            )}
          </form>
        </section>
      )}

      {/* APPOINTMENTS TABLE */}
      <section className="appointment-card">
        <h2>Appointments List</h2>

        {loading ? (
          <p>Loading appointments...</p>
        ) : (
          <div className="appointment-table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Patient</th>
                  <th>Doctor</th>
                  <th>Date</th>
                  <th>Time</th>
                  <th>Reason</th>
                  <th>Status</th>
                  {isAdmin && <th>Actions</th>}
                </tr>
              </thead>
              <tbody>
                {appointments.map((item) => (
                  <tr key={item.id}>
                    <td>{item.patient_name || item.patient_id}</td>
                    <td>{item.doctor_name || item.doctor_id}</td>
                    <td>
                      {item.appointment_date
                        ? String(item.appointment_date).slice(0, 10)
                        : ""}
                    </td>
                    <td>
                      {item.appointment_time
                        ? String(item.appointment_time).slice(0, 5)
                        : ""}
                    </td>
                    <td>{item.reason}</td>
                    <td>{item.status}</td>

                    {isAdmin && (
                      <td>
                        <button onClick={() => handleEdit(item)}>
                          Edit
                        </button>

                        <button onClick={() => handleDelete(item.id)}>
                          Delete
                        </button>
                      </td>
                    )}
                  </tr>
                ))}

                {appointments.length === 0 && (
                  <tr>
                    <td colSpan={isAdmin ? 7 : 6}>
                      No appointments found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

export default AppointmentPage;