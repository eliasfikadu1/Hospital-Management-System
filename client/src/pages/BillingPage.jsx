import { useEffect, useState } from "react";
import "./BillingPage.css";

const API_URL = "http://localhost:5000/api";

function BillingPage() {
  const [bills, setBills] = useState([]);
  const [patients, setPatients] = useState([]);

  const [form, setForm] = useState({
    patient_id: "",
    doctor_fee: "",
    laboratory_fee: "",
    medicine_fee: "",
    other_charges: "",
    payment_method: "Cash"
  });
const total =
  Number(form.doctor_fee || 0) +
  Number(form.laboratory_fee || 0) +
  Number(form.medicine_fee || 0) +
  Number(form.other_charges || 0);

const loadData = async () => {
  try {
    const [billRes, patientRes] = await Promise.all([
      fetch(`${API_URL}/billing`),
      fetch(`${API_URL}/patients`)
    ]);

    if (!billRes.ok || !patientRes.ok) {
      throw new Error("Failed to load data");
    }

    const billData = await billRes.json();
    const patientData = await patientRes.json();

    console.log("BILLS:", billData);
    console.log("PATIENTS:", patientData);

    setBills(billData);
    setPatients(patientData);

  } catch (error) {
    console.error("Loading Error:", error);
  }
};

  useEffect(() => {
    loadData();
  }, []);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const createBill = async (e) => {
    e.preventDefault();

    try {
      const response = await fetch(`${API_URL}/billing`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(form)
      });

      if (!response.ok) {
        throw new Error("Failed to create bill");
      }

      alert("Bill Created Successfully!");

      setForm({
        patient_id: "",
        doctor_fee: "",
        laboratory_fee: "",
        medicine_fee: "",
        other_charges: "",
        payment_method: "Cash"
      });

      loadData();
    } catch (error) {
      alert(error.message);
    }
  };

  const updateStatus = async (id, status) => {
    try {
      await fetch(`${API_URL}/billing/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          payment_status: status
        })
      });

      loadData();
    } catch (error) {
      alert(error.message);
    }
  };

  const deleteBill = async (id) => {
    if (!window.confirm("Delete this bill?")) return;

    await fetch(`${API_URL}/billing/${id}`, {
      method: "DELETE"
    });

    loadData();
  };

  return (
    <div className="billing-page">
      <h1>Billing Management</h1>
      <p>Manage patient invoices and payments.</p>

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
          ["other_charges", "Other Charges"]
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
            />
          </div>
        ))}

        <label>Payment Method</label>
        <select
          name="payment_method"
          value={form.payment_method}
          onChange={handleChange}
        >
          <option>Cash</option>
          <option>Bank</option>
        </select>

        <h3>Total: {total.toFixed(2)} ETB</h3>

        <button type="submit">Create Bill</button>
      </form>

      <h2>Patient Bills</h2>
      <div className="billing-table">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Patient</th>
              <th>Total (ETB)</th>
              <th>Method</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {bills.map((bill) => (
              <tr key={bill.id}>
                <td>{bill.id}</td>
                <td>{bill.patient_name}</td>
                <td>{Number(bill.total_amount).toFixed(2)}</td>
                <td>{bill.payment_method}</td>
                <td>
                  <select
                    value={bill.payment_status}
                    onChange={(e) =>
                      updateStatus(bill.id, e.target.value)
                    }
                  >
                    <option>Pending</option>
                    <option>Paid</option>
                  </select>
                </td>
                <td>
                  <button
                    type="button"
                    onClick={() => deleteBill(bill.id)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}

            {bills.length === 0 && (
              <tr>
                <td colSpan="6">No bills found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default BillingPage;