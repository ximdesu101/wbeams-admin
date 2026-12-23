import { useEffect, useState, useRef } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { AdminMe } from "@/services/authService";

const AUTH_REVALIDATE_TTL_MS = 60_000;
let lastValidatedAt = 0;
let lastValidatedToken = null;

const AuthProtector = () => {
    const [invalid, setInvalid] = useState(false);
    const hasToken = !!localStorage.getItem("token");
    const validatingRef = useRef(false);

    const validateAuth = async ({ force = false } = {}) => {
        if (validatingRef.current) return true;

        const token = localStorage.getItem("token");
        if (!token) {
            lastValidatedAt = 0;
            lastValidatedToken = null;
            return false;
        }

        if (
            !force &&
            lastValidatedToken === token &&
            Date.now() - lastValidatedAt < AUTH_REVALIDATE_TTL_MS
        ) {
            return true;
        }

        validatingRef.current = true;

        try {
            await AdminMe();
            lastValidatedAt = Date.now();
            lastValidatedToken = token;
            return true;
        } catch (error) {
            if (error.response?.status === 401) {
                lastValidatedAt = 0;
                lastValidatedToken = null;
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
                validateAuth({ force: true }).then((valid) => {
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
