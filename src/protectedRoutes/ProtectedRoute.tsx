import { Navigate } from "react-router-dom";

interface ProtectedRouteProps {
  hasAccess: boolean;
  children: React.ReactNode;
}

const ProtectedRoute = ({ hasAccess, children }: ProtectedRouteProps) => {
  return hasAccess ? <>{children}</> : <Navigate to="/" />;
};

export default ProtectedRoute;
