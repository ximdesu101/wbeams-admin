import {
    Area,
    AreaChart,
    CartesianGrid,
    XAxis,
    YAxis,
} from "recharts";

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

const chartConfig = {
    alerts: { label: "Alerts", color: "var(--chart-1)" },
};

const OperatorTrendChart = ({ trend, days }) => {
    const peak = Math.max(...trend.map((day) => day.count), 0);

    return (
        <Card className="h-full">
            <CardHeader>
                <CardTitle>Alert dispatch activity</CardTitle>
                <CardDescription>
                    Alerts sent per day over the last {days} days. Peak: {peak}.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <ChartContainer config={chartConfig} className="h-[280px] w-full">
                    <AreaChart
                        accessibilityLayer
                        data={trend}
                        margin={{ left: 4, right: 12 }}
                    >
                        <CartesianGrid vertical={false} />
                        <XAxis
                            dataKey="label"
                            tickLine={false}
                            axisLine={false}
                            tickMargin={8}
                            minTickGap={16}
                        />
                        <YAxis
                            tickLine={false}
                            axisLine={false}
                            width={32}
                            allowDecimals={false}
                        />
                        <ChartTooltip
                            cursor={false}
                            content={<ChartTooltipContent indicator="line" />}
                        />
                        <Area
                            dataKey="count"
                            type="natural"
                            fill="var(--color-alerts)"
                            fillOpacity={0.25}
                            stroke="var(--color-alerts)"
                            strokeWidth={2}
                        />
                    </AreaChart>
                </ChartContainer>
            </CardContent>
        </Card>
    );
};

export default OperatorTrendChart;
