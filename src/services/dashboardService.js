import api from "@/lib/axios";

export const getDashboardSummary = async () => {
    const response = await api.get("/admin/dashboard/summary");
    return response.data;
};
