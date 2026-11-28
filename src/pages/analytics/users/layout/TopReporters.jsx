import { UsersRound } from "lucide-react";

import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

const TopReporters = ({ rows }) => {
    const visible = (rows ?? []).slice(0, 6);
    const max = visible[0]?.alertsAcknowledged ?? 0;

    return (
        <Card className="h-full">
            <CardHeader>
                <CardTitle>Most responsive users</CardTitle>
                <CardDescription>
                    Recipients with the most acknowledged alerts.
                </CardDescription>
            </CardHeader>
            <Separator />
            <CardContent className="grid content-start gap-4 pt-4">
                {visible.length === 0 ? (
                    <p className="py-10 text-center text-sm text-muted-foreground">
                        No acknowledgements in this period.
                    </p>
                ) : (
                    visible.map((row, index) => (
                        <div
                            key={`${row.name}-${index}`}
                            className="grid gap-1.5"
                        >
                            <div className="flex items-center justify-between gap-3 text-sm">
                                <span className="flex min-w-0 items-center gap-2">
                                    <span className="flex size-6 shrink-0 items-center justify-center rounded-md bg-muted text-xs font-semibold tabular-nums">
                                        {index + 1}
                                    </span>
                                    <span className="min-w-0 truncate font-medium">
                                        {row.name}
                                    </span>
                                </span>
                                <span className="shrink-0 tabular-nums text-muted-foreground">
                                    {Number(row.alertsAcknowledged).toLocaleString()}
                                </span>
                            </div>
                            <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                                <div
                                    className="h-full rounded-full bg-blue-500 dark:bg-blue-400"
                                    style={{
                                        width: `${max > 0 ? (row.alertsAcknowledged / max) * 100 : 0}%`,
                                    }}
                                />
                            </div>
                        </div>
                    ))
                )}
                {visible.length > 0 && (
                    <p className="flex items-center gap-2 text-xs text-muted-foreground">
                        <UsersRound className="size-3.5" />
                        Based on alert acknowledgements in the selected range.
                    </p>
                )}
            </CardContent>
        </Card>
    );
};

export default TopReporters;
