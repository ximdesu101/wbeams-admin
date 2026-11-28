import {
    CircleCheck,
    ClockAlert,
    Percent,
    Timer,
} from "lucide-react";

import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";

const OperatorResponseMetrics = ({ summary }) => {
    const reportCounts = summary.reportStatusCounts ?? {};

    const metrics = [
        {
            title: "Alerts acknowledged",
            value: `${summary.alertAcknowledgementRate ?? 0}%`,
            hint: "Of the alerts sent in this range",
            icon: Percent,
            soft: "bg-blue-100 dark:bg-blue-500/15",
            iconColor: "text-blue-600 dark:text-blue-400",
        },
        {
            title: "Avg. ack. time",
            value: summary.avgAcknowledgementTime ?? "—",
            hint: "Alert sent to first acknowledgement",
            icon: Timer,
            soft: "bg-violet-100 dark:bg-violet-500/15",
            iconColor: "text-violet-600 dark:text-violet-400",
        },
        {
            title: "Avg. resolution",
            value: summary.avgResolutionTime ?? "—",
            hint: "Alert sent to resolution",
            icon: CircleCheck,
            soft: "bg-emerald-100 dark:bg-emerald-500/15",
            iconColor: "text-emerald-600 dark:text-emerald-400",
        },
        {
            title: "Open backlog",
            value: Number(reportCounts.pending ?? 0).toLocaleString(),
            hint: "Assigned reports still pending",
            icon: ClockAlert,
            soft: "bg-amber-100 dark:bg-amber-500/15",
            iconColor: "text-amber-600 dark:text-amber-400",
        },
    ];

    return (
        <Card className="h-full">
            <CardHeader>
                <CardTitle>Operator response performance</CardTitle>
                <CardDescription>
                    How quickly operators acknowledge and resolve alerts.
                </CardDescription>
            </CardHeader>
            <Separator />
            <CardContent className="grid content-start gap-3 pt-4 sm:grid-cols-2">
                {metrics.map((metric) => {
                    const Icon = metric.icon;

                    return (
                        <div
                            key={metric.title}
                            className="flex min-w-0 flex-col gap-2 rounded-lg border bg-muted/20 p-3"
                        >
                            <div className="flex items-center gap-2">
                                <div
                                    className={cn(
                                        "flex size-8 shrink-0 items-center justify-center rounded-lg",
                                        metric.soft
                                    )}
                                >
                                    <Icon className={cn("size-4", metric.iconColor)} />
                                </div>
                                <span className="text-xs font-medium text-muted-foreground">
                                    {metric.title}
                                </span>
                            </div>
                            <p className="text-2xl font-semibold tracking-tight tabular-nums">
                                {metric.value}
                            </p>
                            <p className="text-xs text-muted-foreground">
                                {metric.hint}
                            </p>
                        </div>
                    );
                })}
            </CardContent>
        </Card>
    );
};

export default OperatorResponseMetrics;
