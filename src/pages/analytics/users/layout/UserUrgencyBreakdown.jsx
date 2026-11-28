import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
    percentage,
    RECIPIENT_ROLE_LABELS,
    RECIPIENT_ROLE_ORDER,
    RECIPIENT_ROLE_STYLES,
} from "@/lib/roleAnalytics";
import { cn } from "@/lib/utils";

const UserUrgencyBreakdown = ({ summary }) => {
    const counts = summary.roleCounts ?? {};

    const peak = Math.max(
        ...RECIPIENT_ROLE_ORDER.map((role) => counts[role] ?? 0),
        0
    );

    return (
        <Card className="h-full">
            <CardHeader>
                <CardTitle>Recipient roles</CardTitle>
                <CardDescription>
                    Registered users grouped by their role.
                </CardDescription>
            </CardHeader>
            <Separator />
            <CardContent className="pt-4">
                <div className="flex h-40 items-end justify-around gap-3">
                    {RECIPIENT_ROLE_ORDER.map((role) => {
                        const count = counts[role] ?? 0;
                        const height =
                            peak === 0 || count === 0
                                ? "2px"
                                : `${Math.max((count / peak) * 100, 6)}%`;

                        return (
                            <div
                                key={role}
                                className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2"
                            >
                                <span className="text-sm font-semibold tabular-nums">
                                    {Number(count).toLocaleString()}
                                </span>
                                <div
                                    className={cn(
                                        "w-full max-w-12 rounded-t-md",
                                        RECIPIENT_ROLE_STYLES[role].bar
                                    )}
                                    style={{ height }}
                                    role="img"
                                    aria-label={`${RECIPIENT_ROLE_LABELS[role]}: ${count} recipients`}
                                />
                                <span className="text-center text-xs text-muted-foreground">
                                    {RECIPIENT_ROLE_LABELS[role]}
                                </span>
                            </div>
                        );
                    })}
                </div>
                <p className="mt-4 text-center text-xs text-muted-foreground">
                    {percentage(counts.student ?? 0, summary.totalRecipients)}% of
                    recipients are students.
                </p>
            </CardContent>
        </Card>
    );
};

export default UserUrgencyBreakdown;
