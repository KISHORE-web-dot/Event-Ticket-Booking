import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ children, role }) {
    const { currentUser, userRole } = useAuth();

    // Note: Loading state should ideally be handled in AuthContext or here with a spinner.
    // Assuming AuthProvider handles initial loading before rendering children.

    if (!currentUser) {
        return <Navigate to="/login" />;
    }

    if (role && userRole !== role) {
        // If user tries to access admin route but is user, go to user dashboard
        if (role === 'admin' && userRole === 'user') {
            return <Navigate to="/dashboard" />;
        }
        // If admin tries to access user route, maybe allow? Or go to admin dashboard?
        // Let's strict separate for now unless requirements say otherwise.
        if (role === 'user' && userRole === 'admin') {
            return <Navigate to="/admin" />;
        }
    }

    return children;
}
