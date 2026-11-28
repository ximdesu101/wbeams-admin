import { useQuery } from "@tanstack/react-query";

import { getRecipientPerformance } from "@/services/analyticsService";

/**
 * Role-specific admin analytics for the User Reports tab.
 * All aggregates come from the server so every chart and table shares the
 * same date window and the same source records.
 */
const useRecipientPerformance = (days = 7) => {
    const { data, isLoading, isError } = useQuery({
        queryKey: ["reports", "analytics", "recipient-performance", days],
        queryFn: () => getRecipientPerformance(days),
        staleTime: 15_000,
        placeholderData: (previousData) => previousData,
    });

    const payload = data?.data ?? {};

    return {
        summary: payload.summary ?? {},
        trend: payload.trend ?? [],
        recipients: payload.recipients ?? [],
        topByAcknowledged: payload.topByAcknowledged ?? [],
        topByPending: payload.topByPending ?? [],
        acknowledgementChannels: payload.acknowledgementChannels ?? [],
        isLoading,
        isError,
    };
};

export default useRecipientPerformance;
