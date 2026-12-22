import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "./LaboratoryPage.css";

const API_URL = "/api";

const emptyForm = {
  patient_id: "",
  test_name: "",
  test_result: "",
  test_status: "Pending",
};

function LaboratoryPage() {
  const [patients, setPatients] = useState([]);
  const [tests, setTests] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [form, setForm] = useState(emptyForm);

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

  // LOAD LABORATORY TESTS
  const fetchData = async () => {
    if (!token) {
      setMessage("Please login first.");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(`${API_URL}/laboratory`, {
        headers: authHeaders,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to load laboratory tests");
      }

      setTests(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Laboratory Loading Error:", error);
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  // LOAD PATIENTS - ADMIN ONLY
  const fetchPatients = async () => {
    if (!isAdmin) return;

    try {
      const response = await fetch(`${API_URL}/patients`, {
        headers: authHeaders,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to load patients");
      }

      setPatients(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Patient Loading Error:", error);
      setMessage(error.message);
    }
  };

  useEffect(() => {
    fetchData();
    fetchPatients();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // ADD TEST - ADMIN ONLY
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!isAdmin) {
      setMessage("Only admin can add laboratory tests.");
      return;
    }

    try {
      const response = await fetch(`${API_URL}/laboratory`, {
        method: "POST",
        headers: authHeaders,
        body: JSON.stringify({
          ...form,
          patient_id: Number(form.patient_id),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to add test");
      }

      setMessage("Laboratory test added successfully!");
      setForm(emptyForm);
      await fetchData();
    } catch (error) {
      console.error("Add Laboratory Error:", error);
      setMessage(error.message);
    }
  };

  // UPDATE TEST - ADMIN ONLY
  const handleUpdate = async (test) => {
    if (!isAdmin) return;

    const result = window.prompt(
      "Enter Laboratory Test Result:",
      test.test_result || ""
    );

    if (result === null) return;

    try {
      const response = await fetch(
        `${API_URL}/laboratory/${test.id}`,
        {
          method: "PUT",
          headers: authHeaders,
          body: JSON.stringify({
            test_result: result,
            test_status: "Completed",
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Update failed");
      }

      setMessage("Test updated successfully!");
      await fetchData();
    } catch (error) {
      console.error("Update Laboratory Error:", error);
      setMessage(error.message);
    }
  };

  // DELETE TEST - ADMIN ONLY
  const handleDelete = async (id) => {
    if (!isAdmin) return;

    if (!window.confirm("Delete this laboratory test?")) return;
    try {
      const response = await fetch(`${API_URL}/laboratory/${id}`, {
        method: "DELETE",
        headers: authHeaders,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Delete failed");
      }

      setMessage("Test deleted successfully!");
      await fetchData();
    } catch (error) {
      console.error("Delete Laboratory Error:", error);
      setMessage(error.message);
    }
  };

  return (
    <div className="laboratory-page">
      <header className="laboratory-header">
        <div>
          <h1>Laboratory Management</h1>
          <p>Manage patient laboratory tests and results</p>
        </div>

        <Link to="/dashboard" className="lab-back-btn">
          Back to Dashboard
        </Link>
      </header>

      {message && <div className="lab-message">{message}</div>}

      {isAdmin && (
        <section className="lab-card">
          <h2>Add New Laboratory Test</h2>

          <form onSubmit={handleSubmit}>
            <div className="lab-form-grid">
              <div>
                <label>Select Patient</label>
                <select
                  name="patient_id"
                  value={form.patient_id}
                  onChange={handleChange}
                  required
                >
                  <option value="">Choose Patient</option>

                  {patients.map((patient) => {
                    const id = patient.id ?? patient.patient_id;

                    return (
                      <option key={id} value={id}>
                        {patient.full_name || patient.name} (ID: {id})
                      </option>
                    );
                  })}
                </select>
              </div>

              <div>
                <label>Test Name</label>
                <input
                  name="test_name"
                  value={form.test_name}
                  onChange={handleChange}
                  placeholder="Enter test name"
                  required
                />
              </div>

              <div>
                <label>Test Result</label>
                <input
                  name="test_result"
                  value={form.test_result}
                  onChange={handleChange}
                  placeholder="Enter test result"
                />
              </div>

              <div>
                <label>Test Status</label>
                <select
                  name="test_status"
                  value={form.test_status}
                  onChange={handleChange}
                >
                  <option value="Pending">Pending</option>
                  <option value="Completed">Completed</option>
                </select>
              </div>
            </div>

            <button type="submit" className="lab-save-btn">
              Add Laboratory Test
            </button>
          </form>
        </section>
      )}

      <section className="lab-card">
        <h2>Laboratory Records ({tests.length})</h2>

        {loading ? (
          <p>Loading laboratory records...</p>
        ) : (
          <div className="lab-table-wrapper">
            <table className="lab-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Patient</th>
                  <th>Test Name</th>
                  <th>Result</th>
                  <th>Status</th>
                  <th>Date</th>
                  {isAdmin && <th>Actions</th>}
                </tr>
              </thead>

              <tbody>
                {tests.map((test) => (
                  <tr key={test.id}>
                    <td>{test.id}</td>
                    <td>{test.patient_name || test.patient_id}</td>
                    <td>{test.test_name}</td>
                    <td>{test.test_result || "Not available"}</td>
                    <td>
                      <span
                        className={
                          test.test_status === "Completed"
                            ? "lab-completed"
                            : "lab-pending"
                        }
                      >
                        {test.test_status}
                      </span>
                    </td>
                    <td>
                      {test.test_date
                        ? new Date(test.test_date).toLocaleDateString()
                        : "-"}
                    </td>

                    {isAdmin && (
                      <td className="lab-actions">
                        <button
                          onClick={() => handleUpdate(test)}
                          className="lab-edit-btn"
                        >
                          Update
                        </button>

                        <button
                          onClick={() => handleDelete(test.id)}
                          className="lab-delete-btn"
                        >
                          Delete
                        </button>
                      </td>
                    )}
                  </tr>
                ))}

                {tests.length === 0 && (
                  <tr>
                    <td colSpan={isAdmin ? 7 : 6}>
                      No laboratory tests found.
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

export default LaboratoryPage;
