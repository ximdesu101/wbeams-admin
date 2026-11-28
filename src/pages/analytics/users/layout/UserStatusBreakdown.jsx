import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
    ACKNOWLEDGEMENT_LABELS,
    ACKNOWLEDGEMENT_ORDER,
    ACKNOWLEDGEMENT_STYLES,
    percentage,
} from "@/lib/roleAnalytics";
import { cn } from "@/lib/utils";

const UserStatusBreakdown = ({ summary }) => {
    const counts = summary.acknowledgementStatusCounts ?? {};

    return (
        <Card className="h-full">
            <CardHeader>
                <CardTitle>Alert acknowledgement</CardTitle>
                <CardDescription>
                    How recipients responded to role-based alerts.
                </CardDescription>
            </CardHeader>
            <Separator />
            <CardContent className="grid content-start gap-4 pt-4">
                <div
                    className="flex h-3 w-full overflow-hidden rounded-full bg-muted"
                    role="img"
                    aria-label="Alert acknowledgement distribution"
                >
                    {ACKNOWLEDGEMENT_ORDER.map((status) => {
                        const share = percentage(
                            counts[status] ?? 0,
                            summary.totalAlertsReceived
                        );

                        return (
                            <div
                                key={status}
                                className={cn("h-full", ACKNOWLEDGEMENT_STYLES[status].bar)}
                                style={{ width: `${share}%` }}
                            />
                        );
                    })}
                </div>
                <div className="grid grid-cols-2 gap-3">
                    {ACKNOWLEDGEMENT_ORDER.map((status) => (
                        <div key={status} className="grid gap-1">
                            <span className="flex items-center gap-2 text-xs text-muted-foreground">
                                <span
                                    className={cn(
                                        "size-2.5 shrink-0 rounded-full",
                                        ACKNOWLEDGEMENT_STYLES[status].bar
                                    )}
                                />
                                {ACKNOWLEDGEMENT_LABELS[status]}
                            </span>
                            <span className="text-lg font-semibold tabular-nums">
                                {Number(counts[status] ?? 0).toLocaleString()}
                            </span>
                        </div>
                    ))}
                </div>
            </CardContent>
        </Card>
    );
};

export default UserStatusBreakdown;
