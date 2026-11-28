import { useMemo, useState } from "react";
import { CircleSlash, Loader, Search } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import TablePagination from "@/components/common/TablePagination";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import {
    InputGroup,
    InputGroupAddon,
    InputGroupInput,
} from "@/components/ui/input-group";
import { Separator } from "@/components/ui/separator";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import {
    OPERATOR_STATUS_LABELS,
    OPERATOR_STATUS_ORDER,
    OPERATOR_STATUS_STYLES,
} from "@/lib/roleAnalytics";
import { cn } from "@/lib/utils";

const PAGE_SIZE = 8;

const OperatorReportsTable = ({ operators, isLoading, isError }) => {
    const [search, setSearch] = useState("");
    const [status, setStatus] = useState("all");
    const [page, setPage] = useState(1);

    const filtered = useMemo(() => {
        const term = search.trim().toLowerCase();

        return [...operators]
            .sort((first, second) => second.alertsSent - first.alertsSent)
            .filter((operator) => {
                const matchesStatus =
                    status === "all" || operator.statusKey === status;
                const matchesTerm =
                    term.length === 0 ||
                    [operator.name, operator.operatorId, operator.status]
                        .join(" ")
                        .toLowerCase()
                        .includes(term);

                return matchesStatus && matchesTerm;
            });
    }, [operators, search, status]);

    const lastPage = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    const currentPage = Math.min(page, lastPage);
    const visible = filtered.slice(
        (currentPage - 1) * PAGE_SIZE,
        currentPage * PAGE_SIZE
    );

    return (
        <Card>
            <CardHeader>
                <CardTitle>Operator leaderboard</CardTitle>
                <CardDescription>
                    Alert dispatch and report handling by operator.
                </CardDescription>
            </CardHeader>
            <Separator />
            <CardContent className="grid gap-4 pt-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <InputGroup className="sm:w-80">
                        <InputGroupInput
                            placeholder="Search operators..."
                            value={search}
                            onChange={(event) => {
                                setSearch(event.target.value);
                                setPage(1);
                            }}
                        />
                        <InputGroupAddon>
                            <Search />
                        </InputGroupAddon>
                    </InputGroup>
                    <Select
                        value={status}
                        onValueChange={(value) => {
                            setStatus(value);
                            setPage(1);
                        }}
                    >
                        <SelectTrigger className="sm:w-48">
                            <SelectValue placeholder="Filter by status" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All statuses</SelectItem>
                            {OPERATOR_STATUS_ORDER.map((key) => (
                                <SelectItem key={key} value={key}>
                                    {OPERATOR_STATUS_LABELS[key]}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>

                <div className="overflow-x-auto">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Operator</TableHead>
                                <TableHead>Operator ID</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="text-right">Alerts sent</TableHead>
                                <TableHead className="text-right">Reports handled</TableHead>
                                <TableHead className="text-right">Ack. rate</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {isLoading ? (
                                <TableRow>
                                    <TableCell colSpan={6} className="h-28 text-center">
                                        <span className="inline-flex items-center gap-2 text-sm text-muted-foreground">
                                            <Loader className="animate-spin" /> Loading operators...
                                        </span>
                                    </TableCell>
                                </TableRow>
                            ) : isError ? (
                                <TableRow>
                                    <TableCell colSpan={6} className="h-28 text-center">
                                        <span className="inline-flex items-center gap-2 text-sm text-destructive">
                                            <CircleSlash /> Failed to load operators.
                                        </span>
                                    </TableCell>
                                </TableRow>
                            ) : visible.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={6} className="h-28 text-center">
                                        <span className="inline-flex items-center gap-2 text-sm text-muted-foreground">
                                            <CircleSlash /> No operators match the current filters.
                                        </span>
                                    </TableCell>
                                </TableRow>
                            ) : (
                                visible.map((operator) => {
                                    const statusKey = OPERATOR_STATUS_ORDER.includes(
                                        operator.statusKey
                                    )
                                        ? operator.statusKey
                                        : "inactive";

                                    return (
                                        <TableRow
                                            key={operator.operatorId || operator.name}
                                            className="odd:bg-muted/30"
                                        >
                                            <TableCell className="max-w-40 truncate font-medium">
                                                {operator.name || "Unknown operator"}
                                            </TableCell>
                                            <TableCell className="whitespace-nowrap text-sm text-muted-foreground">
                                                {operator.operatorId || "—"}
                                            </TableCell>
                                            <TableCell>
                                                <Badge
                                                    variant="outline"
                                                    className={cn(
                                                        "border-transparent",
                                                        OPERATOR_STATUS_STYLES[statusKey].soft,
                                                        OPERATOR_STATUS_STYLES[statusKey].text
                                                    )}
                                                >
                                                    {OPERATOR_STATUS_LABELS[statusKey]}
                                                </Badge>
                                            </TableCell>
                                            <TableCell className="text-right tabular-nums">
                                                {Number(operator.alertsSent).toLocaleString()}
                                            </TableCell>
                                            <TableCell className="text-right tabular-nums">
                                                {Number(operator.reportsHandled).toLocaleString()}
                                            </TableCell>
                                            <TableCell className="text-right tabular-nums text-muted-foreground">
                                                {operator.alertAcknowledgementRate ?? 0}%
                                            </TableCell>
                                        </TableRow>
                                    );
                                })
                            )}
                        </TableBody>
                    </Table>
                </div>

                <TablePagination
                    currentPage={currentPage}
                    lastPage={lastPage}
                    onPageChange={setPage}
                    total={filtered.length}
                />
            </CardContent>
        </Card>
    );
};

export default OperatorReportsTable;
