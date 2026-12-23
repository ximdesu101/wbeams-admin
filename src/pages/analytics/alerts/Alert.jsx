import { useQuery } from "@tanstack/react-query";
import ExportReportButton from "@/components/common/ExportReportButton";
import { getAlertsAnalyticsSummary } from "@/services/analyticsService";
import AlertChannel from "./layout/AlertChannel";
import AcknowledgeVia from "./layout/AcknowledgeVia";
import EmailDeliveryPerformance from "./layout/EmailDeliveryPerformance";
import EmailCardMetrics from "./layout/EmailCardMetrics";
import SMSCardMetrics from "./layout/SMSCardMetrics";
import SMSDeliveryPerformance from "./layout/SMSDeliveryPerformance";
import EmergencyCategory from "./layout/EmergencyCategory";
import ResponseMetrics from "./layout/ResponseMetrics";
import GeographicSummary from "./layout/GeographicSummary";

const Alert = () => {
    const { data, isLoading } = useQuery({
        queryKey: ["reports", "analytics", "alerts-summary"],
        queryFn: getAlertsAnalyticsSummary,
        staleTime: 30_000,
    });

    const summary = data?.data ?? {};

    return (
        <div className="grid gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="grid gap-1">
                    <h2 className="text-lg font-semibold tracking-tight">
                        Alert reports
                    </h2>
                    <p className="text-sm text-muted-foreground">
                        Delivery channels, acknowledgement and response performance.
                    </p>
                </div>
                <ExportReportButton type="alerts" />
            </div>
            <div className="grid grid-cols-3 gap-4">
                <div className="col-span-2">
                    <AlertChannel data={summary.alert_channel} isLoading={isLoading} />
                </div>
                <AcknowledgeVia data={summary.acknowledge_via} isLoading={isLoading} />
            </div>
            <div className="grid grid-cols-3 gap-4">
                <EmailCardMetrics data={summary.email_metrics} isLoading={isLoading} />
                <div className="col-span-2">
                    <EmailDeliveryPerformance
                        data={summary.email_delivery_performance}
                        isLoading={isLoading}
                    />
                </div>
            </div>
            <div className="grid grid-cols-3 gap-4">
                <div className="col-span-2">
                    <SMSDeliveryPerformance
                        data={summary.sms_delivery_performance}
                        isLoading={isLoading}
                    />
                </div>
                <SMSCardMetrics data={summary.sms_metrics} isLoading={isLoading} />
            </div>
            <div className="grid grid-cols-2 gap-4">
                <EmergencyCategory
                    data={summary.emergency_category}
                    isLoading={isLoading}
                />
                <ResponseMetrics
                    data={summary.response_metrics}
                    isLoading={isLoading}
                />
            </div>
            <GeographicSummary
                data={summary.geographic_summary}
                isLoading={isLoading}
            />
        </div>
    )
}

export default Alert