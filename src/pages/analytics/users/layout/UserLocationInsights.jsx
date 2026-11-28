import { useMemo, useState } from "react";
import { CircleSlash, Search } from "lucide-react";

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
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { percentage } from "@/lib/roleAnalytics";

const PAGE_SIZE = 5;

const UserLocationInsights = ({ acknowledgementChannels }) => {
    const [search, setSearch] = useState("");
    const [page, setPage] = useState(1);

    const total = acknowledgementChannels.reduce(
        (sum, row) => sum + row.count,
        0
    );
    const filtered = useMemo(
        () =>
            acknowledgementChannels.filter((row) =>
                row.channel.toLowerCase().includes(search.trim().toLowerCase())
            ),
        [acknowledgementChannels, search]
    );

    const lastPage = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    const currentPage = Math.min(page, lastPage);
    const visible = filtered.slice(
        (currentPage - 1) * PAGE_SIZE,
        currentPage * PAGE_SIZE
    );

    return (
        <Card className="h-full">
            <CardHeader>
                <CardTitle>How alerts are acknowledged</CardTitle>
                <CardDescription>
                    Channels used by recipients to respond to alerts.
                </CardDescription>
            </CardHeader>
            <Separator />
            <CardContent className="grid content-start gap-4 pt-4">
                <InputGroup>
                    <InputGroupInput
                        placeholder="Search channels..."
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

                {visible.length === 0 ? (
                    <div className="flex flex-col items-center justify-center gap-2 py-10 text-center text-sm text-muted-foreground">
                        <CircleSlash /> No channels match this search.
                    </div>
                ) : (
                    <>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Channel</TableHead>
                                    <TableHead className="text-right">Acknowledged</TableHead>
                                    <TableHead className="text-right">Share</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {visible.map((row) => (
                                    <TableRow key={row.key}>
                                        <TableCell className="max-w-44 truncate font-medium">
                                            {row.channel}
                                        </TableCell>
                                        <TableCell className="text-right tabular-nums">
                                            {Number(row.count).toLocaleString()}
                                        </TableCell>
                                        <TableCell className="text-right tabular-nums text-muted-foreground">
                                            {percentage(row.count, total)}%
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                        <TablePagination
                            currentPage={currentPage}
                            lastPage={lastPage}
                            onPageChange={setPage}
                            total={filtered.length}
                        />
                    </>
                )}
            </CardContent>
        </Card>
    );
};

export default UserLocationInsights;
