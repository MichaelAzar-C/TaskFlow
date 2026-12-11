import { Navigate } from "react-router-dom";

// Only a logged-in admin may see these pages. This controls the screens;
// the API is what actually protects the data.
function ProtectedRoute({ children }) {
  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user") || "null");

  if (!token || user?.role !== "admin") {
    return <Navigate to="/login" replace />;
  }

  return children;
}

export default ProtectedRoute;
