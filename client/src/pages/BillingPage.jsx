import { useEffect, useState } from "react";
import "./BillingPage.css";

const API_URL = "/api";

const emptyForm = {
  patient_id: "",
  doctor_fee: "",
  laboratory_fee: "",
  medicine_fee: "",
  other_charges: "",
  payment_method: "Cash",
};

function BillingPage() {
  const [bills, setBills] = useState([]);
  const [patients, setPatients] = useState([]);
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

  const role = user.role;
  const isAdmin = role === "admin";

  const authHeaders = {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  };

  const total =
    Number(form.doctor_fee || 0) +
    Number(form.laboratory_fee || 0) +
    Number(form.medicine_fee || 0) +
    Number(form.other_charges || 0);

  // Load bills and patients
  const loadData = async () => {
    if (!token) {
      setMessage("Please login again. Authentication token not found.");
      return;
    }

    try {
      setLoading(true);
      setMessage("");

      const requests = [
        fetch(`${API_URL}/billing`, {
          headers: authHeaders,
        }),
      ];

      if (isAdmin) {
        requests.push(
          fetch(`${API_URL}/patients`, {
            headers: authHeaders,
          })
        );
      }

      const responses = await Promise.all(requests);

      const billRes = responses[0];

      if (!billRes.ok) {
        const data = await billRes.json().catch(() => ({}));
        throw new Error(data.message || "Failed to load bills.");
      }

      const billData = await billRes.json();
      setBills(Array.isArray(billData) ? billData : []);

      if (isAdmin) {
        const patientRes = responses[1];

        if (!patientRes.ok) {
          const data = await patientRes.json().catch(() => ({}));
          throw new Error(data.message || "Failed to load patients.");
        }

        const patientData = await patientRes.json();
        setPatients(Array.isArray(patientData) ? patientData : []);
      }
    } catch (error) {
      setMessage(error.message || "Failed to load billing data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Handle form changes
  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  // Create bill - Admin only
  const createBill = async (e) => {
    e.preventDefault();

    if (!isAdmin) {
      setMessage("Only Admin can create bills.");
      return;
    }

    try {
      setMessage("");

      const response = await fetch(`${API_URL}/billing`, {
        method: "POST",
        headers: authHeaders,
        body: JSON.stringify(form),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.message || "Failed to create bill.");
      }

      setMessage("Bill created successfully!");
      setForm(emptyForm);

      await loadData();
    } catch (error) {
      setMessage(error.message);
    }
  };

  // Update payment status - Admin only
  const updateStatus = async (id, status) => {
    if (!isAdmin) return;

    try {
      setMessage("");

      const response = await fetch(`${API_URL}/billing/${id}`, {
        method: "PUT",
        headers: authHeaders,
        body: JSON.stringify({
          payment_status: status,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.message || "Failed to update payment status.");
      }

      setMessage("Payment status updated successfully!");
      await loadData();
    } catch (error) {
      setMessage(error.message);
    }
  };

  // Delete bill - Admin only
  const deleteBill = async (id) => {
    if (!isAdmin) return;

if (!window.confirm("Are you sure you want to delete this bill?")) {
      return;
    }

    try {
      setMessage("");

      const response = await fetch(`${API_URL}/billing/${id}`, {
        method: "DELETE",
        headers: authHeaders,
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete bill.");
      }

      setMessage("Bill deleted successfully!");
      await loadData();
    } catch (error) {
      setMessage(error.message);
    }
  };

  return (
    <div className="billing-page">
      <header className="billing-header">
        <div>
          <h1>Billing Management</h1>
          <p>Manage patient invoices and payments.</p>
          <p>
            Logged in as: <strong>{role || "Unknown"}</strong>
          </p>
        </div>
      </header>

      {message && (
        <div className="billing-message">
          {message}
        </div>
      )}

      {/* CREATE BILL - ADMIN ONLY */}
      {isAdmin && (
        <form className="billing-form" onSubmit={createBill}>
          <h2>Create New Bill</h2>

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

          {[
            ["doctor_fee", "Doctor Fee"],
            ["laboratory_fee", "Laboratory Fee"],
            ["medicine_fee", "Medicine Fee"],
            ["other_charges", "Other Charges"],
          ].map(([name, label]) => (
            <div key={name}>
              <label>{label}</label>
              <input
                type="number"
                name={name}
                min="0"
                step="0.01"
                value={form[name]}
                onChange={handleChange}
                required
              />
            </div>
          ))}

          <label>Payment Method</label>
          <select
            name="payment_method"
            value={form.payment_method}
            onChange={handleChange}
          >
            <option value="Cash">Cash</option>
            <option value="Bank">Bank</option>
          </select>

          <h3>Total: {total.toFixed(2)} ETB</h3>

          <button type="submit" disabled={loading}>
            Create Bill
          </button>
        </form>
      )}

      {/* BILLING RECORDS */}
      <section className="billing-records">
        <h2>Patient Bills ({bills.length})</h2>

        {loading ? (
          <p>Loading bills...</p>
        ) : (
          <div className="billing-table">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Patient</th>
                  <th>Total (ETB)</th>
                  <th>Method</th>
                  <th>Status</th>
                  {isAdmin && <th>Actions</th>}
                </tr>
              </thead>

              <tbody>
                {bills.map((bill) => (
                  <tr key={bill.id}>
                    <td>{bill.id}</td>
                    <td>{bill.patient_name || bill.patient_id}</td>
                    <td>
                      {Number(bill.total_amount || 0).toFixed(2)}
                    </td>
                    <td>{bill.payment_method}</td>

                    <td>
                      {isAdmin ? (
                        <select
                          value={bill.payment_status || "Pending"}
                          onChange={(e) =>
                            updateStatus(bill.id, e.target.value)
                            }
                        >
                          <option value="Pending">Pending</option>
                          <option value="Paid">Paid</option>
                        </select>
                      ) : (
                        <span>{bill.payment_status || "Pending"}</span>
                      )}
                    </td>

                    {isAdmin && (
                      <td>
                        <button
                          type="button"
                          onClick={() => deleteBill(bill.id)}
                        >
                          Delete
                        </button>
                      </td>
                    )}
                  </tr>
                ))}

                {bills.length === 0 && (
                  <tr>
                    <td colSpan={isAdmin ? 6 : 5}>
                      No bills found.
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

export default BillingPage;