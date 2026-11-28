import { useState } from "react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import ExportReportButton from "@/components/common/ExportReportButton";
import useDocumentTitle from "@/hooks/useDocumentTitle";
import useOperatorPerformance from "@/hooks/useOperatorPerformance";
import OperatorCardMetrics from "./layout/OperatorCardMetrics";
import OperatorTrendChart from "./layout/OperatorTrendChart";
import OperatorStatusDonut from "./layout/OperatorStatusDonut";
import OperatorUrgencyChart from "./layout/OperatorUrgencyChart";
import OperatorResponseMetrics from "./layout/OperatorResponseMetrics";
import OperatorReportsTable from "./layout/OperatorReportsTable";
import OperatorWorkload from "./layout/OperatorWorkload";

const RANGES = [7, 14, 30];

const Operator = () => {
    useDocumentTitle("NwSSU Alerts | Operator Reports");
    const [range, setRange] = useState(7);

    const {
        summary,
        trend,
        operators,
        isLoading,
        isError,
    } = useOperatorPerformance(range);

    return (
        <div className="grid gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="grid gap-1">
                    <h2 className="text-lg font-semibold tracking-tight">
                        Operator reports
                    </h2>
                    <p className="text-sm text-muted-foreground">
                        Assignment load, handling status and response performance.
                    </p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                    <Tabs
                        value={String(range)}
                        onValueChange={(value) => setRange(Number(value))}
                    >
                        <TabsList>
                            {RANGES.map((days) => (
                                <TabsTrigger key={days} value={String(days)}>
                                    {days} days
                                </TabsTrigger>
                            ))}
                        </TabsList>
                    </Tabs>
                    <ExportReportButton type="operators" />
                </div>
            </div>

            <OperatorCardMetrics summary={summary} />

            <div className="grid gap-4 xl:grid-cols-3">
                <div className="xl:col-span-2">
                    <OperatorTrendChart trend={trend} days={range} />
                </div>
                <OperatorStatusDonut summary={summary} />
            </div>

            <div className="grid gap-4 lg:grid-cols-2">
                <OperatorUrgencyChart summary={summary} />
                <OperatorResponseMetrics summary={summary} />
            </div>

            <div className="grid gap-4 xl:grid-cols-5">
                <div className="xl:col-span-3">
                    <OperatorReportsTable
                        operators={operators}
                        isLoading={isLoading}
                        isError={isError}
                    />
                </div>
                <div className="xl:col-span-2">
                    <OperatorWorkload operators={operators} />
                </div>
            </div>
        </div>
    );
};

export default Operator;
