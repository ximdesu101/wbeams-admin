import { useQuery } from "@tanstack/react-query";
import useDocumentTitle from "@/hooks/useDocumentTitle";
import { getDashboardSummary } from "@/services/dashboardService";
import DashboardMetrics from "./layouts/CardMetrics";
import OverallSentAlerts from "./layouts/OverallSentAlerts";
import RecentSentAlerts from "./layouts/RecentSentAlerts";
import RecentReports from "./layouts/RecentReports";
import QuickAction from "./layouts/QuickAction";

const Dashboard = () => {
    useDocumentTitle("NwSSU Alerts | Dashboard");

    const { data, isLoading, isError } = useQuery({
        queryKey: ["dashboard-summary"],
        queryFn: getDashboardSummary,
    });

    const summary = data?.data;

    return (
        <>
            <DashboardMetrics
                alertStats={summary?.alert_stats}
                reportStats={summary?.report_stats}
            />
            <OverallSentAlerts
                dispatchStats={summary?.dispatch_stats}
                isLoading={isLoading}
                isError={isError}
            />
            <div className="grid grid-cols-2 gap-4">
                <RecentSentAlerts alerts={summary?.recent_alerts} />
                <RecentReports reports={summary?.recent_reports} />
            </div>
            <QuickAction />
        </>
    );
};

export default Dashboard;