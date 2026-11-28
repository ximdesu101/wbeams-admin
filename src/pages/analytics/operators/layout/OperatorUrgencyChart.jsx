import { Bar, BarChart, Cell, XAxis, YAxis } from "recharts";

import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import {
    ChartContainer,
    ChartTooltip,
    ChartTooltipContent,
} from "@/components/ui/chart";
import {
    STATUS_LABELS,
    STATUS_ORDER,
} from "@/lib/roleAnalytics";

const chartConfig = {
    pending: { label: "Pending", color: "var(--chart-3)" },
    acknowledged: { label: "Acknowledged", color: "var(--chart-1)" },
    resolved: { label: "Resolved", color: "var(--chart-2)" },
    rejected: { label: "Rejected", color: "var(--chart-4)" },
};

const OperatorUrgencyChart = ({ summary }) => {
    const counts = summary.reportStatusCounts ?? {};

    const data = STATUS_ORDER.map((status) => ({
        status,
        label: STATUS_LABELS[status],
        count: counts[status] ?? 0,
    }));

    return (
        <Card className="h-full">
            <CardHeader>
                <CardTitle>Report handling mix</CardTitle>
                <CardDescription>
                    Status of reports assigned to operators in this period.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <ChartContainer config={chartConfig} className="h-[260px] w-full">
                    <BarChart
                        accessibilityLayer
                        layout="vertical"
                        data={data}
                        margin={{ left: 8, right: 16 }}
                    >
                        <XAxis type="number" hide allowDecimals={false} />
                        <YAxis
                            type="category"
                            dataKey="label"
                            tickLine={false}
                            axisLine={false}
                            width={82}
                        />
                        <ChartTooltip
                            cursor={false}
                            content={<ChartTooltipContent indicator="dot" />}
                        />
                        <Bar dataKey="count" radius={4} barSize={18}>
                            {data.map((item) => (
                                <Cell
                                    key={item.status}
                                    fill={`var(--color-${item.status})`}
                                />
                            ))}
                        </Bar>
                    </BarChart>
                </ChartContainer>
            </CardContent>
        </Card>
    );
};

export default OperatorUrgencyChart;
