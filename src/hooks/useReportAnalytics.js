import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";

import {
    buildReportAnalytics,
    filterReportsByRange,
} from "@/lib/reportAnalytics";
import { getReportAnalyticsData } from "@/services/reportService";

/**
 * Shared data layer for the admin operator/user report tabs.
 * Each tab owns its own layout and presentation components.
 *
 * The `days` window is sent to the server so the query only fetches the
 * relevant slice of history instead of the entire reports table.
 */
const useReportAnalytics = (days = 7) => {
    const {
        data,
        isLoading,
        isError,
    } = useQuery({
        queryKey: ["reports", "analytics", days],
        queryFn: () => getReportAnalyticsData(days),
        staleTime: 15_000,
        placeholderData: (previousData) => previousData,
    });

    const reports = useMemo(
        () => (Array.isArray(data?.data) ? data.data : []),
        [data]
    );
    const inRange = useMemo(
        () => filterReportsByRange(reports, days),
        [reports, days]
    );
    const analytics = useMemo(
        () => buildReportAnalytics(inRange, days),
        [inRange, days]
    );

    return {
        reports,
        inRange,
        analytics,
        isLoading,
        isError,
    };
};

export default useReportAnalytics;
