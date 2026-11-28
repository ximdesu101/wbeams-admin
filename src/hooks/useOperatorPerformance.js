import { useQuery } from "@tanstack/react-query";

import { getOperatorPerformance } from "@/services/analyticsService";

/**
 * Role-specific admin analytics for the Operator Reports tab.
 * All aggregates come from the server so every chart and table shares the
 * same date window and the same source records.
 */
const useOperatorPerformance = (days = 7) => {
    const { data, isLoading, isError } = useQuery({
        queryKey: ["reports", "analytics", "operator-performance", days],
        queryFn: () => getOperatorPerformance(days),
        staleTime: 15_000,
        placeholderData: (previousData) => previousData,
    });

    const payload = data?.data ?? {};

    return {
        summary: payload.summary ?? {},
        trend: payload.trend ?? [],
        operators: payload.operators ?? [],
        topByAlerts: payload.topByAlerts ?? [],
        topByReports: payload.topByReports ?? [],
        isLoading,
        isError,
    };
};

export default useOperatorPerformance;
