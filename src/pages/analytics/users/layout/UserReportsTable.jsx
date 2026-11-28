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
    RECIPIENT_STATUS_STYLES,
} from "@/lib/roleAnalytics";
import { cn } from "@/lib/utils";

const PAGE_SIZE = 8;

const RECIPIENT_STATUS_ORDER = ["active", "deactivated"];
const RECIPIENT_STATUS_LABELS = {
    active: "Active",
    deactivated: "Deactivated",
};

const UserReportsTable = ({ recipients, isLoading, isError }) => {
    const [search, setSearch] = useState("");
    const [status, setStatus] = useState("all");
    const [page, setPage] = useState(1);

    const filtered = useMemo(() => {
        const term = search.trim().toLowerCase();

        return [...recipients]
            .sort((first, second) => second.alertsAcknowledged - first.alertsAcknowledged)
            .filter((recipient) => {
                const matchesStatus =
                    status === "all" || recipient.statusKey === status;
                const matchesTerm =
                    term.length === 0 ||
                    [recipient.name, recipient.role, recipient.status]
                        .join(" ")
                        .toLowerCase()
                        .includes(term);

                return matchesStatus && matchesTerm;
            });
    }, [recipients, search, status]);

    const lastPage = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    const currentPage = Math.min(page, lastPage);
    const visible = filtered.slice(
        (currentPage - 1) * PAGE_SIZE,
        currentPage * PAGE_SIZE
    );

    return (
        <Card>
            <CardHeader>
                <CardTitle>Recipient leaderboard</CardTitle>
                <CardDescription>
                    Alert reach and acknowledgement activity by recipient.
                </CardDescription>
            </CardHeader>
            <Separator />
            <CardContent className="grid gap-4 pt-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <InputGroup className="sm:w-80">
                        <InputGroupInput
                            placeholder="Search recipients..."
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
                            {RECIPIENT_STATUS_ORDER.map((key) => (
                                <SelectItem key={key} value={key}>
                                    {RECIPIENT_STATUS_LABELS[key]}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>

                <div className="overflow-x-auto">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Recipient</TableHead>
                                <TableHead>Role</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="text-right">Received</TableHead>
                                <TableHead className="text-right">Acknowledged</TableHead>
                                <TableHead className="text-right">Pending</TableHead>
                                <TableHead className="text-right">Ack. rate</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {isLoading ? (
                                <TableRow>
                                    <TableCell colSpan={7} className="h-28 text-center">
                                        <span className="inline-flex items-center gap-2 text-sm text-muted-foreground">
                                            <Loader className="animate-spin" /> Loading recipients...
                                        </span>
                                    </TableCell>
                                </TableRow>
                            ) : isError ? (
                                <TableRow>
                                    <TableCell colSpan={7} className="h-28 text-center">
                                        <span className="inline-flex items-center gap-2 text-sm text-destructive">
                                            <CircleSlash /> Failed to load recipients.
                                        </span>
                                    </TableCell>
                                </TableRow>
                            ) : visible.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={7} className="h-28 text-center">
                                        <span className="inline-flex items-center gap-2 text-sm text-muted-foreground">
                                            <CircleSlash /> No recipients match the current filters.
                                        </span>
                                    </TableCell>
                                </TableRow>
                            ) : (
                                visible.map((recipient) => {
                                    const statusKey = RECIPIENT_STATUS_ORDER.includes(
                                        recipient.statusKey
                                    )
                                        ? recipient.statusKey
                                        : "deactivated";

                                    return (
                                        <TableRow
                                            key={recipient.name}
                                            className="transition-colors hover:bg-muted/40"
                                        >
                                            <TableCell className="max-w-44 truncate font-medium">
                                                {recipient.name || "Unknown recipient"}
                                            </TableCell>
                                            <TableCell className="whitespace-nowrap text-sm text-muted-foreground">
                                                {recipient.role || "—"}
                                            </TableCell>
                                            <TableCell>
                                                <Badge
                                                    variant="outline"
                                                    className={cn(
                                                        "border-transparent",
                                                        RECIPIENT_STATUS_STYLES[statusKey].soft,
                                                        RECIPIENT_STATUS_STYLES[statusKey].text
                                                    )}
                                                >
                                                    {RECIPIENT_STATUS_LABELS[statusKey]}
                                                </Badge>
                                            </TableCell>
                                            <TableCell className="text-right tabular-nums">
                                                {Number(recipient.alertsReceived).toLocaleString()}
                                            </TableCell>
                                            <TableCell className="text-right tabular-nums text-emerald-600 dark:text-emerald-400">
                                                {Number(recipient.alertsAcknowledged).toLocaleString()}
                                            </TableCell>
                                            <TableCell className="text-right tabular-nums text-amber-600 dark:text-amber-400">
                                                {Number(recipient.pendingAlerts).toLocaleString()}
                                            </TableCell>
                                            <TableCell className="text-right tabular-nums text-muted-foreground">
                                                {recipient.acknowledgementRate ?? 0}%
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

export default UserReportsTable;
