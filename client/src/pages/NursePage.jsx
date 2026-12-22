import { useEffect, useState } from "react";
import "./NursePage.css";

const API_URL = "/api/nurses";

function NursePage() {
  const [nurses, setNurses] = useState([]);
  const [pendingNurses, setPendingNurses] = useState([]);
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState(null);

  const [form, setForm] = useState({
    full_name: "",
    gender: "",
    phone: "",
    email: "",
    department: "",
    address: "",
  });

  const token = localStorage.getItem("token");

  const getHeaders = () => ({
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  });

  // FETCH APPROVED NURSES
  const fetchNurses = async () => {
    try {
      const response = await fetch(API_URL, {
        headers: getHeaders(),
      });

      if (!response.ok) {
        throw new Error("Failed to fetch nurses");
      }

      const data = await response.json();
      setNurses(data);
    } catch (error) {
      console.error("Fetch Nurses Error:", error);
    }
  };

  // FETCH PENDING NURSES
  const fetchPendingNurses = async () => {
    try {
      const response = await fetch(`${API_URL}/pending`, {
        headers: getHeaders(),
      });

      if (!response.ok) {
        throw new Error("Failed to fetch pending nurses");
      }

      const data = await response.json();
      setPendingNurses(data);
    } catch (error) {
      console.error("Fetch Pending Nurses Error:", error);
    }
  };

  useEffect(() => {
    fetchNurses();
    fetchPendingNurses();
  }, []);

  // FORM CHANGE
  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  // RESET FORM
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

  // ADD / UPDATE NURSE
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const url = editingId
        ? `${API_URL}/${editingId}`
        : API_URL;

      const response = await fetch(url, {
        method: editingId ? "PUT" : "POST",
        headers: getHeaders(),
        body: JSON.stringify(form),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to save nurse");
      }

      alert(
        editingId
          ? "Nurse Updated Successfully!"
          : "Nurse Added Successfully!"
      );

      resetForm();
      fetchNurses();
    } catch (error) {
      alert(error.message);
    }
  };

  // EDIT NURSE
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

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // DELETE NURSE
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this nurse?")) {
      return;
    }

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
        headers: getHeaders(),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Delete failed");
      }

      alert("Nurse deleted successfully!");

      fetchNurses();
    } catch (error) {
      alert(error.message);
    }
  };

  // APPROVE NURSE
  const handleApprove = async (id) => {
    if (!window.confirm("Approve this nurse registration?")) {
      return;
    }

    try {
      const response = await fetch(`${API_URL}/${id}/approve`, {
        method: "PUT",
        headers: getHeaders(),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Approval failed");
      }

      alert("Nurse approved successfully!");
      await fetchPendingNurses();
      await fetchNurses();
    } catch (error) {
      alert(error.message);
    }
  };

  // SEARCH
  const filteredNurses = nurses.filter((nurse) =>
    nurse.full_name?.toLowerCase().includes(search.toLowerCase()) ||
    nurse.phone?.includes(search) ||
    String(nurse.id).includes(search)
  );

  return (
    <div className="nurse-page">

      {/* HEADER */}
      <div className="nurse-header">
        <div>
          <h1>Nurses Management</h1>
          <p>Register and manage hospital nurses</p>
        </div>

        <h3>Total Nurses: {nurses.length}</h3>
      </div>

      {/* PENDING APPROVALS */}
      <div className="nurse-table-card">
        <h2>Pending Nurse Approvals</h2>

        <p>
          Nurses waiting for administrator approval:
          {" "}{pendingNurses.length}
        </p>

        <div className="nurse-table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Nurse ID</th>
                <th>Name</th>
                <th>Username</th>
                <th>Email</th>
                <th>Gender</th>
                <th>Phone</th>
                <th>Department</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {pendingNurses.map((nurse) => (
                <tr key={nurse.id}>
                  <td>{nurse.id}</td>
                  <td>{nurse.full_name}</td>
                  <td>{nurse.username || "-"}</td>
                  <td>{nurse.email || "-"}</td>
                  <td>{nurse.gender || "-"}</td>
                  <td>{nurse.phone || "-"}</td>
                  <td>{nurse.department || "-"}</td>

                  <td>
                    <button
                      type="button"
                      onClick={() => handleApprove(nurse.id)}
                    >
                      Approve
                    </button>
                  </td>
                </tr>
              ))}

              {pendingNurses.length === 0 && (
                <tr>
                  <td colSpan="8">
                    No pending nurse registrations.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ADD / UPDATE FORM */}
      <div className="nurse-form-card">
        <h2>
          {editingId ? "Update Nurse" : "Add New Nurse"}
        </h2>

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

      {/* APPROVED NURSES */}
      <div className="nurse-table-card">
        <h2>Approved Nurses List</h2>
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
                  <td>{nurse.gender || "-"}</td>
                  <td>{nurse.phone || "-"}</td>
                  <td>{nurse.email || "-"}</td>
                  <td>{nurse.department || "-"}</td>

                  <td>
                    <button
                      type="button"
                      onClick={() => handleEdit(nurse)}
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(nurse.id)}
                    >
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
