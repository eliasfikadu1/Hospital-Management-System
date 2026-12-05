import { Link } from "react-router-dom";

export default function UnauthorizedPage() {
  return (
    <div style={{ textAlign: "center", padding: "80px 20px" }}>
      <h1>403 - Access Denied</h1>
      <p>You don't have permission to access this page.</p>
      <Link to="/login">Go to Login</Link>
    </div>
  );
}