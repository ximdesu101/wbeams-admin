import {
    Pagination,
    PaginationContent,
    PaginationEllipsis,
    PaginationItem,
    PaginationLink,
    PaginationNext,
    PaginationPrevious,
} from "@/components/ui/pagination";
import { cn } from "@/lib/utils";

function getPageItems(current, last) {
    if (last <= 7) {
        return Array.from({ length: last }, (_, index) => index + 1);
    }

    const pages = [1, last, current - 1, current, current + 1]
        .filter((page) => page >= 1 && page <= last)
        .sort((a, b) => a - b);

    const items = [];
    pages.forEach((page, index) => {
        if (index > 0 && page - pages[index - 1] > 1) {
            items.push(`ellipsis-${page}`);
        }
        items.push(page);
    });

    return items;
}

export default function TablePagination({
    currentPage = 1,
    lastPage = 1,
    onPageChange,
    total,
    className,
}) {
    const last = Math.max(1, Number(lastPage) || 1);
    const current = Math.min(Math.max(1, Number(currentPage) || 1), last);
    const pageItems = getPageItems(current, last);

    const previousClass =
        current <= 1 ? "pointer-events-none opacity-50" : "cursor-pointer";
    const nextClass =
        current >= last ? "pointer-events-none opacity-50" : "cursor-pointer";

    const label =
        total === undefined || total === null
            ? `Page ${current} of ${last}`
            : total === 0
              ? "No results"
              : `Page ${current} of ${last} · ${total} total`;

    return (
        <div
            className={cn(
                "flex items-center justify-end px-2 py-2",
                className
            )}
        >
            <div className="flex-1 text-sm text-muted-foreground">{label}</div>
            <div>
                <Pagination>
                    <PaginationContent>
                        <PaginationItem>
                            <PaginationPrevious
                                onClick={() => onPageChange?.(current - 1)}
                                className={previousClass}
                            />
                        </PaginationItem>

                        {pageItems.map((item) =>
                            typeof item === "string" ? (
                                <PaginationItem key={item}>
                                    <PaginationEllipsis />
                                </PaginationItem>
                            ) : (
                                <PaginationItem key={item}>
                                    <PaginationLink
                                        onClick={() => onPageChange?.(item)}
                                        isActive={current === item}
                                        className="cursor-pointer"
                                    >
                                        {item}
                                    </PaginationLink>
                                </PaginationItem>
                            )
                        )}

                        <PaginationItem>
                            <PaginationNext
                                onClick={() => onPageChange?.(current + 1)}
                                className={nextClass}
                            />
                        </PaginationItem>
                    </PaginationContent>
                </Pagination>
            </div>
        </div>
    );
}
