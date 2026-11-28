import { CircleSlash } from "lucide-react";

import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";

const OperatorWorkload = ({ operators }) => {
    const rows = [...operators]
        .sort((first, second) => second.reportsAcknowledged - first.reportsAcknowledged)
        .slice(0, 8);

    return (
        <Card className="h-full">
            <CardHeader>
                <CardTitle>Top report handlers</CardTitle>
                <CardDescription>
                    Operators with the most acknowledged reports.
                </CardDescription>
            </CardHeader>
            <Separator />
            <CardContent>
                {rows.length === 0 ? (
                    <div className="flex flex-col items-center justify-center gap-2 py-14 text-center text-sm text-muted-foreground">
                        <CircleSlash />
                        No report activity in this period.
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Operator</TableHead>
                                    <TableHead className="text-right">Alerts</TableHead>
                                    <TableHead className="text-right">Handled</TableHead>
                                    <TableHead className="text-right">Acknowledged</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {rows.map((row) => (
                                    <TableRow key={row.operatorId || row.name}>
                                        <TableCell className="max-w-40 truncate font-medium">
                                            {row.name || "Unknown operator"}
                                        </TableCell>
                                        <TableCell className="text-right tabular-nums">
                                            {Number(row.alertsSent).toLocaleString()}
                                        </TableCell>
                                        <TableCell className="text-right tabular-nums text-blue-600 dark:text-blue-400">
                                            {Number(row.reportsHandled).toLocaleString()}
                                        </TableCell>
                                        <TableCell className="text-right tabular-nums text-emerald-600 dark:text-emerald-400">
                                            {Number(row.reportsAcknowledged).toLocaleString()}
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </div>
                )}
            </CardContent>
        </Card>
    );
};

export default OperatorWorkload;
