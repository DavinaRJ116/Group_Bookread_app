// ProtectedRoute.js  just to know how things work-----------
import { Navigate } from "react-router-dom";

const ProtectedRoute = ({ allowedRoles, children }) => {
  const role = localStorage.getItem("role");

  // If not logged in
  if (!role) {
    return <Navigate to="/" replace />;
  }

  // If role not allowed
  if (!allowedRoles.includes(role)) {
    return <Navigate to="/" replace />;
  }

  // Access granted
  return children;
};

export default ProtectedRoute;
