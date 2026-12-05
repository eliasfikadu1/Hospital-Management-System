import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "./LaboratoryPage.css";

const API_URL = "http://localhost:5000/api";

function LaboratoryPage() {
  const [patients, setPatients] = useState([]);
  const [tests, setTests] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const emptyForm = {
    patient_id: "",
    test_name: "",
    test_result: "",
    test_status: "Pending"
  };

  const [form, setForm] = useState(emptyForm);

  // Fetch Patients and Laboratory Tests
  const fetchData = async () => {
    try {
      setLoading(true);

      const [patientRes, testRes] = await Promise.all([
        fetch(`${API_URL}/patients`),
        fetch(`${API_URL}/laboratory`)
      ]);

      if (!patientRes.ok || !testRes.ok) {
        throw new Error("Failed to load data");
      }

      const patientData = await patientRes.json();
      const testData = await testRes.json();

      setPatients(patientData);
      setTests(testData);

    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Handle Input
  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  // Add Laboratory Test
  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    try {
      const response = await fetch(`${API_URL}/laboratory`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(form)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to add test");
      }

      setMessage("Laboratory test added successfully!");
      setForm(emptyForm);
      fetchData();

    } catch (error) {
      setMessage(error.message);
    }
  };

  // Update Test Status and Result
  const handleUpdate = async (test) => {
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
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            test_result: result,
            test_status: "Completed"
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Update failed");
      }

      setMessage("Test updated successfully!");
      fetchData();

    } catch (error) {
      setMessage(error.message);
    }
  };

  // Delete Test
  const handleDelete = async (id) => {
    if (!window.confirm("Delete this laboratory test?")) return;

    try {
      const response = await fetch(
        `${API_URL}/laboratory/${id}`,
        { method: "DELETE" }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Delete failed");
      }

      setMessage("Test deleted successfully!");
      fetchData();

    } catch (error) {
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

      {message && (
        <div className="lab-message">{message}</div>
      )}

      {/* ADD TEST FORM */}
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

                {patients.map((patient) => (
                  <option key={patient.id} value={patient.id}>
                    {patient.full_name} (ID: {patient.id})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label>Test Name</label>
              <input
                type="text"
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
                type="text"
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

      {/* LABORATORY TESTS TABLE */}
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
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {tests.map((test) => (
                  <tr key={test.id}>
                    <td>{test.id}</td>
                    <td>{test.patient_name}</td>
                    <td>{test.test_name}</td>
                    <td>{test.test_result || "Not available"}</td>

                    <td>
                      <span className={
                        test.test_status === "Completed"
                          ? "lab-completed"
                          : "lab-pending"
                      }>
                        {test.test_status}
                      </span>
                    </td>

                    <td>
                      {test.test_date
                        ? new Date(test.test_date).toLocaleDateString()
                        : "-"}
                    </td>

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
                  </tr>
                ))}

                {tests.length === 0 && (
                  <tr>
                    <td colSpan="7">No laboratory tests found.</td>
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