import api from "@/lib/axios";

export const getSettings = async () => {
    const response = await api.get("/admin/settings");
    return response.data;
};

export const updateSiteSettings = async (data) => {
    const response = await api.put("/admin/settings/site", data);
    return response.data;
};

export const updateSessionSettings = async (data) => {
    const response = await api.put("/admin/settings/session", data);
    return response.data;
};

export const toggleMaintenance = async (maintenanceMode) => {
    const response = await api.patch("/admin/settings/maintenance", {
        maintenance_mode: maintenanceMode,
    });
    return response.data;
};
