import axios from "axios";
import { toast } from "sonner";

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL,
    headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
    },
});

api.interceptors.request.use((config) => {
    const token = localStorage.getItem("token"); 
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

let maintenanceNotified = false;

api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401 && !error.config?.url?.includes("/login")) {
            localStorage.removeItem("token");
            localStorage.removeItem("admin");
            if (window.location.pathname !== "/") {
                window.location.assign("/");
            }
        }

        if (error.response?.status === 503 && !maintenanceNotified) {
            maintenanceNotified = true;
            toast.error("The system is currently under maintenance. Please try again later.");
            window.setTimeout(() => {
                maintenanceNotified = false;
            }, 10000);
        }

        return Promise.reject(error);
    }
);

export default api;
