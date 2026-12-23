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

  // Get logged-in user and token
  const token = localStorage.getItem("token");

  let user = {};
  try {
    user = JSON.parse(localStorage.getItem("user") || "{}");
  } catch {
    user = {};
  }

  const role = user.role;
  const isAdmin = role === "admin";

  // Authorization headers
  const authHeaders = {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  };

  // Fetch laboratory records and patients
  const fetchData = async () => {
    if (!token) {
      setMessage("Please login again. Authentication token not found.");
      return;
    }

    try {
      setLoading(true);
      setMessage("");

      const requests = [
        fetch(`${API_URL}/laboratory`, {
          headers: authHeaders,
        }),
      ];

      // Only Admin needs the patient list for adding tests
      if (isAdmin) {
        requests.push(
          fetch(`${API_URL}/patients`, {
            headers: authHeaders,
          })
        );
      }

      const responses = await Promise.all(requests);

      const testRes = responses[0];

      if (!testRes.ok) {
        const errorData = await testRes.json().catch(() => ({}));
        throw new Error(
          errorData.message || "Failed to load laboratory records."
        );
      }

      const testData = await testRes.json();
      setTests(Array.isArray(testData) ? testData : []);

      if (isAdmin) {
        const patientRes = responses[1];

        if (!patientRes.ok) {
          const errorData = await patientRes.json().catch(() => ({}));
          throw new Error(
            errorData.message || "Failed to load patients."
          );
        }

        const patientData = await patientRes.json();
        setPatients(Array.isArray(patientData) ? patientData : []);
      }
    } catch (error) {
      setMessage(error.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Handle form inputs
  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  // Add laboratory test - Admin only
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!isAdmin) {
      setMessage("Only Admin can add laboratory tests.");
      return;
    }

    try {
      setMessage("");

      const response = await fetch(`${API_URL}/laboratory`, {
        method: "POST",
        headers: authHeaders,
        body: JSON.stringify(form),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.message || "Failed to add laboratory test.");
      }

      setMessage("Laboratory test added successfully!");
      setForm(emptyForm);
      await fetchData();
    } catch (error) {
      setMessage(error.message);
    }
  };

  // Update laboratory test - Admin only
  const handleUpdate = async (test) => {
    if (!isAdmin) return;

    const result = window.prompt(
      "Enter Laboratory Test Result:",
      test.test_result || ""
    );

    if (result === null) return;

    try {
      setMessage("");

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

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.message || "Failed to update test.");
      }
      setMessage("Laboratory test updated successfully!");
      await fetchData();
    } catch (error) {
      setMessage(error.message);
    }
  };

  // Delete laboratory test - Admin only
  const handleDelete = async (id) => {
    if (!isAdmin) return;

    if (!window.confirm("Are you sure you want to delete this test?")) {
      return;
    }

    try {
      setMessage("");

      const response = await fetch(
        `${API_URL}/laboratory/${id}`,
        {
          method: "DELETE",
          headers: authHeaders,
        }
      );

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete test.");
      }

      setMessage("Laboratory test deleted successfully!");
      await fetchData();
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
          <p>
            Logged in as: <strong>{role || "Unknown"}</strong>
          </p>
        </div>

        <Link to="/dashboard" className="lab-back-btn">
          Back to Dashboard
        </Link>
      </header>

      {message && (
        <div className="lab-message">
          {message}
        </div>
      )}

      {/* ADD TEST FORM - ADMIN ONLY */}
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
      )}

      {/* LABORATORY RECORDS */}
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
                        {test.test_status || "Pending"}
                      </span>
                    </td>

                    <td>
                      {test.test_date
                        ? new Date(test.test_date).toLocaleDateString()
                        : test.created_at
                        ? new Date(test.created_at).toLocaleDateString()
                        : "-"}
                    </td>

                    {isAdmin && (
                      <td className="lab-actions">
                        <button
                          type="button"
                          onClick={() => handleUpdate(test)}
                          className="lab-edit-btn"
                        >
                          Update
                        </button>

                        <button
                          type="button"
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