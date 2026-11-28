import { Cell, Pie, PieChart } from "recharts";

import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { ChartContainer, ChartTooltip } from "@/components/ui/chart";
import {
    OPERATOR_STATUS_LABELS,
    OPERATOR_STATUS_ORDER,
    percentage,
} from "@/lib/roleAnalytics";

const chartConfig = {
    active: { label: "Active", color: "var(--chart-1)" },
    inactive: { label: "Pending Activation", color: "var(--chart-3)" },
    expired: { label: "Expired", color: "var(--chart-5)" },
    deactivated: { label: "Deactivated", color: "var(--chart-4)" },
};

const OperatorStatusDonut = ({ summary }) => {
    const counts = summary.operatorStatusCounts ?? {};

    const data = OPERATOR_STATUS_ORDER.map((status) => ({
        status,
        label: OPERATOR_STATUS_LABELS[status],
        count: counts[status] ?? 0,
    })).filter((item) => item.count > 0);

    return (
        <Card className="h-full">
            <CardHeader>
                <CardTitle>Operator status</CardTitle>
                <CardDescription>
                    Current activation status of registered operators.
                </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4">
                {data.length === 0 ? (
                    <p className="py-16 text-center text-sm text-muted-foreground">
                        No operators in this period.
                    </p>
                ) : (
                    <>
                        <ChartContainer config={chartConfig} className="mx-auto h-[200px] w-full max-w-[240px]">
                            <PieChart>
                                <ChartTooltip
                                    content={({ active, payload }) => {
                                        if (!active || !payload?.length) {
                                            return null;
                                        }
                                        const item = payload[0].payload;
                                        return (
                                            <div className="rounded-lg border bg-background px-3 py-2 text-xs shadow-md">
                                                <p className="font-medium">{item.label}</p>
                                                <p className="text-muted-foreground">
                                                    {item.count} operator{item.count === 1 ? "" : "s"}
                                                </p>
                                            </div>
                                        );
                                    }}
                                />
                                <Pie
                                    data={data}
                                    dataKey="count"
                                    nameKey="label"
                                    innerRadius={55}
                                    outerRadius={85}
                                    paddingAngle={2}
                                    strokeWidth={0}
                                >
                                    {data.map((item) => (
                                        <Cell
                                            key={item.status}
                                            fill={`var(--color-${item.status})`}
                                        />
                                    ))}
                                </Pie>
                            </PieChart>
                        </ChartContainer>
                        <div className="grid gap-2">
                            {data.map((item) => (
                                <div
                                    key={item.status}
                                    className="flex items-center justify-between gap-3 text-sm"
                                >
                                    <span className="flex items-center gap-2">
                                        <span
                                            className="size-2.5 shrink-0 rounded-full"
                                            style={{
                                                backgroundColor: `var(--color-${item.status})`,
                                            }}
                                        />
                                        {item.label}
                                    </span>
                                    <span className="tabular-nums text-muted-foreground">
                                        {item.count}{" "}
                                        <span className="text-xs">
                                            ({percentage(item.count, summary.totalOperators)}%)
                                        </span>
                                    </span>
                                </div>
                            ))}
                        </div>
                    </>
                )}
            </CardContent>
        </Card>
    );
};

export default OperatorStatusDonut;
