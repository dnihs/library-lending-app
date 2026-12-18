import { useEffect } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuthStore } from "../store/useAuthStore";

// Route guard that protects librarian-only routes and enforce token expiry
export default function ProtectedRoute() {
    const session = useAuthStore((state) => state.session);
    const checkSession = useAuthStore((state) => state.checkSession);
    const location = useLocation();

    useEffect(() => {
        checkSession();
    }, [checkSession, location.pathname]);

    if (!session) {
        return <Navigate to="/login" replace state={{ from: location }} />;
    }

    return <Outlet />;
}
