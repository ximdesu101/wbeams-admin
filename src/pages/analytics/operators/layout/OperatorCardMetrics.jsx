import { CircleCheck, FileCheck2, Send, UserRoundCog } from "lucide-react";

import {
    Card,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";

const OperatorCardMetrics = ({ summary }) => {
    const metrics = [
        {
            title: "Active operators",
            value: summary.activeOperators ?? 0,
            hint: "Ready to handle incoming reports",
            icon: UserRoundCog,
            soft: "bg-blue-100 dark:bg-blue-500/15",
            iconColor: "text-blue-600 dark:text-blue-400",
        },
        {
            title: "Alerts sent",
            value: summary.totalAlertsSent ?? 0,
            hint: "Emergency alerts dispatched",
            icon: Send,
            soft: "bg-sky-100 dark:bg-sky-500/15",
            iconColor: "text-sky-600 dark:text-sky-400",
        },
        {
            title: "Reports handled",
            value: summary.totalReportsHandled ?? 0,
            hint: "Reports assigned to operators",
            icon: FileCheck2,
            soft: "bg-emerald-100 dark:bg-emerald-500/15",
            iconColor: "text-emerald-600 dark:text-emerald-400",
        },
        {
            title: "Acknowledged",
            value: summary.totalAcknowledgedReports ?? 0,
            hint: "Reports acknowledged by operators",
            icon: CircleCheck,
            soft: "bg-amber-100 dark:bg-amber-500/15",
            iconColor: "text-amber-600 dark:text-amber-400",
        },
    ];

    return (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {metrics.map((metric) => {
                const Icon = metric.icon;

                return (
                    <Card key={metric.title}>
                        <CardHeader>
                            <div className="flex items-start justify-between gap-3">
                                <div className="grid gap-1">
                                    <CardDescription>{metric.title}</CardDescription>
                                    <CardTitle className="text-3xl tabular-nums">
                                        {Number(metric.value).toLocaleString()}
                                    </CardTitle>
                                </div>
                                <div
                                    className={cn(
                                        "flex size-10 shrink-0 items-center justify-center rounded-lg",
                                        metric.soft
                                    )}
                                >
                                    <Icon className={cn("size-5", metric.iconColor)} />
                                </div>
                            </div>
                            <CardDescription className="text-xs">
                                {metric.hint}
                            </CardDescription>
                        </CardHeader>
                    </Card>
                );
            })}
        </div>
    );
};

export default OperatorCardMetrics;
