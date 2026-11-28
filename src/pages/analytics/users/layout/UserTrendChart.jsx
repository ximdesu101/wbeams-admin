import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";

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
    acknowledgements: { label: "Acknowledgements", color: "var(--chart-2)" },
};

const UserTrendChart = ({ trend, days }) => (
    <Card>
        <CardHeader>
            <CardTitle>Recipient acknowledgement activity</CardTitle>
            <CardDescription>
                Alerts acknowledged per day over the last {days} days.
            </CardDescription>
        </CardHeader>
        <CardContent>
            <ChartContainer config={chartConfig} className="h-[280px] w-full">
                <BarChart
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
                        content={<ChartTooltipContent indicator="dot" />}
                    />
                    <Bar
                        dataKey="count"
                        fill="var(--color-acknowledgements)"
                        radius={4}
                    />
                </BarChart>
            </ChartContainer>
        </CardContent>
    </Card>
);

export default UserTrendChart;
