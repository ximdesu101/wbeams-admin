import { useState } from "react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import ExportReportButton from "@/components/common/ExportReportButton";
import useDocumentTitle from "@/hooks/useDocumentTitle";
import useRecipientPerformance from "@/hooks/useRecipientPerformance";
import UserCardMetrics from "./layout/UserCardMetrics";
import UserStatusBreakdown from "./layout/UserStatusBreakdown";
import UserUrgencyBreakdown from "./layout/UserUrgencyBreakdown";
import UserTrendChart from "./layout/UserTrendChart";
import UserLocationInsights from "./layout/UserLocationInsights";
import TopReporters from "./layout/TopReporters";
import UserReportsTable from "./layout/UserReportsTable";

const RANGES = [7, 14, 30];

const User = () => {
    useDocumentTitle("NwSSU Alerts | User Reports");
    const [range, setRange] = useState(7);

    const {
        summary,
        trend,
        recipients,
        topByAcknowledged,
        acknowledgementChannels,
        isLoading,
        isError,
    } = useRecipientPerformance(range);

    return (
        <div className="grid gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="grid gap-1">
                    <h2 className="text-lg font-semibold tracking-tight">
                        User reports
                    </h2>
                    <p className="text-sm text-muted-foreground">
                        Submissions from registered users and where they came from.
                    </p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                    <Tabs
                        value={String(range)}
                        onValueChange={(value) => setRange(Number(value))}
                    >
                        <TabsList>
                            {RANGES.map((days) => (
                                <TabsTrigger key={days} value={String(days)}>
                                    {days} days
                                </TabsTrigger>
                            ))}
                        </TabsList>
                    </Tabs>
                    <ExportReportButton type="users" />
                </div>
            </div>

            <UserCardMetrics summary={summary} />

            <div className="grid gap-4 md:grid-cols-2">
                <UserStatusBreakdown summary={summary} />
                <UserUrgencyBreakdown summary={summary} />
            </div>

            <UserTrendChart trend={trend} days={range} />

            <div className="grid gap-4 lg:grid-cols-3">
                <div className="lg:col-span-2">
                    <UserLocationInsights
                        acknowledgementChannels={acknowledgementChannels}
                    />
                </div>
                <TopReporters rows={topByAcknowledged} />
            </div>

            <UserReportsTable
                recipients={recipients}
                isLoading={isLoading}
                isError={isError}
            />
        </div>
    );
};

export default User;
