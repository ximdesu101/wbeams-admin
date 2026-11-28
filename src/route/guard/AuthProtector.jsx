import { useEffect, useState, useRef } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { AdminMe } from "@/services/authService";

const AuthProtector = () => {
    const [invalid, setInvalid] = useState(false);
    const hasToken = !!localStorage.getItem("token");
    const validatingRef = useRef(false);

    const validateAuth = async () => {
        if (validatingRef.current) return true;
        validatingRef.current = true;

        const token = localStorage.getItem("token");
        if (!token) {
            validatingRef.current = false;
            return false;
        }

        try {
            await AdminMe();
            return true;
        } catch (error) {
            if (error.response?.status === 401) {
                localStorage.removeItem("token");
                localStorage.removeItem("admin");
                return false;
            }
            return true;
        } finally {
            validatingRef.current = false;
        }
    };

    useEffect(() => {
        validateAuth().then((valid) => {
            if (!valid) {
                setInvalid(true);
            }
        });

        const handlePageShow = (event) => {
            if (event.persisted) {
                validateAuth().then((valid) => {
                    if (!valid) {
                        setInvalid(true);
                    }
                });
            }
        };

        window.addEventListener("pageshow", handlePageShow);
        return () => window.removeEventListener("pageshow", handlePageShow);
    }, []);

    if (!hasToken || invalid) {
        return <Navigate to="/" replace />;
    }

    return <Outlet />;
};

export default AuthProtector;
