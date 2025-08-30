import { Navigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

const AdminRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return <div>Loading...</div>; // Or a spinner component
  }

  // Check if the user is authenticated and has the 'ROLE_ADMIN'
  const isAdmin = user && user.roles && user.roles.includes("ROLE_ADMIN");

  return isAdmin ? children : <Navigate to="/" replace />;
};

export default AdminRoute;
