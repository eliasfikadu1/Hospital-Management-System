import { useEffect, useState } from "react";
import "./AppointmentPage.css";

const API_URL = "http://localhost:5000/api/appointments";

function AppointmentPage() {
  const [appointments, setAppointments] = useState([]);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [editingId, setEditingId] = useState(null);

  const emptyForm = {
    patient_id: "",
    doctor_id: "",
    appointment_date: "",
    appointment_time: "",
    reason: "",
    status: "Pending",
  };

  const [form, setForm] = useState(emptyForm);

  const fetchAppointments = async () => {
    try {
      const response = await fetch(API_URL);
      if (!response.ok) throw new Error("Failed to load appointments");
      const data = await response.json();
      setAppointments(data);
    } catch (error) {
      console.error(error);
    }
  };

  const fetchOptions = async () => {
    try {
      const [patientRes, doctorRes] = await Promise.all([
        fetch("http://localhost:5000/api/patients"),
        fetch("http://localhost:5000/api/doctors"),
      ]);

      if (!patientRes.ok || !doctorRes.ok) {
        throw new Error("Failed to load patients or doctors");
      }

      setPatients(await patientRes.json());
      setDoctors(await doctorRes.json());
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    fetchAppointments();
    fetchOptions();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const response = await fetch(
        editingId ? `${API_URL}/${editingId}` : API_URL,
        {
          method: editingId ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to save appointment");
      }

      alert(editingId ? "Appointment Updated!" : "Appointment Booked!");

      setForm(emptyForm);
      setEditingId(null);
      fetchAppointments();
    } catch (error) {
      alert(error.message);
    }
  };

  const handleEdit = (item) => {
    setForm({
      patient_id: String(item.patient_id),
      doctor_id: String(item.doctor_id),
      appointment_date: item.appointment_date?.slice(0, 10) || "",
      appointment_time: item.appointment_time?.slice(0, 5) || "",
      reason: item.reason || "",
      status: item.status || "Pending",
    });
    setEditingId(item.id);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this appointment?")) return;

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) throw new Error("Delete failed");

      fetchAppointments();
    } catch (error) {
      alert(error.message);
    }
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

      <section className="appointment-card">
        <h2>{editingId ? "Edit Appointment" : "Book Appointment"}</h2>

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
            <option>Pending</option>
            <option>Confirmed</option>
            <option>Completed</option>
            <option>Cancelled</option>
          </select>

          <button type="submit">
            {editingId ? "Update Appointment" : "Book Appointment"}
          </button>

          {editingId && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setForm(emptyForm);
              }}
            >
              Cancel
            </button>
          )}
        </form>
      </section>

      <section className="appointment-card">
        <h2>Appointments List</h2>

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
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {appointments.map((item) => (
                <tr key={item.id}>
                  <td>{item.patient_name || item.patient_id}</td>
                  <td>{item.doctor_name || item.doctor_id}</td>
                  <td>{item.appointment_date?.slice(0, 10)}</td>
                  <td>{item.appointment_time?.slice(0, 5)}</td>
                  <td>{item.reason}</td>
                  <td>{item.status}</td>
                  <td>
                    <button onClick={() => handleEdit(item)}>
                      Edit
                    </button>
                    <button onClick={() => handleDelete(item.id)}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}

              {appointments.length === 0 && (
                <tr>
                  <td colSpan="7">No appointments found</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export default AppointmentPage;