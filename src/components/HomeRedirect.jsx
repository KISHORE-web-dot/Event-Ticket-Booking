import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function HomeRedirect() {
    const { currentUser, userRole } = useAuth();

    if (!currentUser) {
        return <Navigate to="/login" />;
    }

    if (userRole === 'admin') {
        return <Navigate to="/admin" />;
    }

    return <Navigate to="/dashboard" />;
}
