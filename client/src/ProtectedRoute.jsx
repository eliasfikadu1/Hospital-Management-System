import { Navigate, Outlet } from "react-router-dom";

function ProtectedRoute({ allowedRoles }) {
  const token = localStorage.getItem("token");

  let user = null;

  try {
    user = JSON.parse(
      localStorage.getItem("user") || "null"
    );
  } catch (error) {
    user = null;
  }

  // CHECK LOGIN
  if (!token || !user) {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    return <Navigate to="/login" replace />;
  }

  // CHECK USER ROLE
  const role = String(user.role || "")
    .toLowerCase()
    .trim();

  const roles = (allowedRoles || []).map(
    (r) => String(r).toLowerCase().trim()
  );

  console.log("USER DATA:", user);
  console.log("USER ROLE:", role);
  console.log("ALLOWED ROLES:", roles);

  // CHECK PERMISSION
  if (roles.length > 0 && !roles.includes(role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return <Outlet />;
}

export default ProtectedRoute;