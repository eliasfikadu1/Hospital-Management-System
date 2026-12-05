import { useEffect, useState } from "react";
import "./NursePage.css";

const API_URL = "http://localhost:5000/api/nurses";

function NursePage() {
  const [nurses, setNurses] = useState([]);
  const [form, setForm] = useState({
    full_name: "",
    gender: "",
    phone: "",
    email: "",
    department: "",
    address: "",
  });

  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");

  const fetchNurses = async () => {
    try {
      const response = await fetch(API_URL);
      if (!response.ok) throw new Error("Failed to fetch nurses");
      const data = await response.json();
      setNurses(data);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    fetchNurses();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const resetForm = () => {
    setForm({
      full_name: "",
      gender: "",
      phone: "",
      email: "",
      department: "",
      address: "",
    });
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const url = editingId
        ? `${API_URL}/${editingId}`
        : API_URL;

      const response = await fetch(url, {
        method: editingId ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      if (!response.ok) {
        throw new Error("Failed to save nurse");
      }

      alert(editingId ? "Nurse Updated!" : "Nurse Added!");

      resetForm();
      fetchNurses();
    } catch (error) {
      alert(error.message);
    }
  };

  const handleEdit = (nurse) => {
    setForm({
      full_name: nurse.full_name || "",
      gender: nurse.gender || "",
      phone: nurse.phone || "",
      email: nurse.email || "",
      department: nurse.department || "",
      address: nurse.address || "",
    });

    setEditingId(nurse.id);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this nurse?")) return;

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) throw new Error("Delete failed");

      fetchNurses();
    } catch (error) {
      alert(error.message);
    }
  };

  const filteredNurses = nurses.filter((nurse) =>
    nurse.full_name?.toLowerCase().includes(search.toLowerCase()) ||
    nurse.phone?.includes(search) ||
    String(nurse.id).includes(search)
  );

  return (
    <div className="nurse-page">

      <div className="nurse-header">
        <div>
          <h1>Nurses Management</h1>
          <p>Register and manage hospital nurses</p>
        </div>
        <h3>Total Nurses: {nurses.length}</h3>
      </div>

      <div className="nurse-form-card">
        <h2>{editingId ? "Update Nurse" : "Add New Nurse"}</h2>

        <form onSubmit={handleSubmit}>

          <input
            name="full_name"
            placeholder="Full Name"
            value={form.full_name}
            onChange={handleChange}
            required
          />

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

          <input
            name="phone"
            placeholder="Phone Number"
            value={form.phone}
            onChange={handleChange}
            required
          />

          <input
            name="email"
            type="email"
            placeholder="Email Address"
            value={form.email}
            onChange={handleChange}
          />

          <input
            name="department"
            placeholder="Department"
            value={form.department}
            onChange={handleChange}
            required
          />
          <input
            name="address"
            placeholder="Address"
            value={form.address}
            onChange={handleChange}
          />

          <button type="submit">
            {editingId ? "Update Nurse" : "Add Nurse"}
          </button>

          {editingId && (
            <button type="button" onClick={resetForm}>
              Cancel
            </button>
          )}

        </form>
      </div>

      <div className="nurse-table-card">
        <h2>Nurses List</h2>

        <input
          className="nurse-search"
          placeholder="Search by ID, name or phone..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <div className="nurse-table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Nurse ID</th>
                <th>Name</th>
                <th>Gender</th>
                <th>Phone</th>
                <th>Email</th>
                <th>Department</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredNurses.map((nurse) => (
                <tr key={nurse.id}>
                  <td>{nurse.id}</td>
                  <td>{nurse.full_name}</td>
                  <td>{nurse.gender}</td>
                  <td>{nurse.phone}</td>
                  <td>{nurse.email}</td>
                  <td>{nurse.department}</td>
                  <td>
                    <button onClick={() => handleEdit(nurse)}>
                      Edit
                    </button>
                    <button onClick={() => handleDelete(nurse.id)}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}

              {filteredNurses.length === 0 && (
                <tr>
                  <td colSpan="7">No nurses found</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}

export default NursePage;