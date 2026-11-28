import {
    CircleCheck,
    FileText,
    ShieldCheck,
    UsersRound,
} from "lucide-react";

import {
    Card,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";

const UserCardMetrics = ({ summary }) => {
    const metrics = [
        {
            title: "Registered users",
            value: summary.totalRecipients ?? 0,
            hint: "Recipients tracked in this range",
            icon: UsersRound,
            soft: "bg-blue-100 dark:bg-blue-500/15",
            iconColor: "text-blue-600 dark:text-blue-400",
        },
        {
            title: "Alerts acknowledged",
            value: summary.totalAlertsAcknowledged ?? 0,
            hint: "Responses from recipients",
            icon: CircleCheck,
            soft: "bg-emerald-100 dark:bg-emerald-500/15",
            iconColor: "text-emerald-600 dark:text-emerald-400",
        },
        {
            title: "Pending alerts",
            value: summary.totalPendingAlerts ?? 0,
            hint: "Unacknowledged role-based alerts",
            icon: FileText,
            soft: "bg-amber-100 dark:bg-amber-500/15",
            iconColor: "text-amber-600 dark:text-amber-400",
        },
        {
            title: "Ack. rate",
            value: `${summary.overallAcknowledgementRate ?? 0}%`,
            hint: "Across tracked notifications",
            icon: ShieldCheck,
            soft: "bg-violet-100 dark:bg-violet-500/15",
            iconColor: "text-violet-600 dark:text-violet-400",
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
                                        {metric.title === "Ack. rate"
                                            ? metric.value
                                            : Number(metric.value).toLocaleString()}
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

export default UserCardMetrics;
