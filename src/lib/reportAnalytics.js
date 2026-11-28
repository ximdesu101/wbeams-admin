// Pure helpers for the admin operator/user report analytics tabs.
// No React imports so the calculations stay easy to reason about and reuse.

export const STATUS_ORDER = ["pending", "acknowledged", "resolved", "rejected"];
export const URGENCY_ORDER = ["low", "medium", "high", "critical"];

export const STATUS_LABELS = {
    pending: "Pending",
    acknowledged: "Acknowledged",
    resolved: "Resolved",
    rejected: "Rejected",
};

export const URGENCY_LABELS = {
    low: "Low",
    medium: "Medium",
    high: "High",
    critical: "Critical",
};

// Static class strings so Tailwind can detect them at build time.
export const STATUS_STYLES = {
    pending: {
        bar: "bg-amber-500",
        text: "text-amber-700 dark:text-amber-300",
        soft: "bg-amber-100 dark:bg-amber-500/15",
    },
    acknowledged: {
        bar: "bg-blue-500",
        text: "text-blue-700 dark:text-blue-300",
        soft: "bg-blue-100 dark:bg-blue-500/15",
    },
    resolved: {
        bar: "bg-emerald-500",
        text: "text-emerald-700 dark:text-emerald-300",
        soft: "bg-emerald-100 dark:bg-emerald-500/15",
    },
    rejected: {
        bar: "bg-rose-500",
        text: "text-rose-700 dark:text-rose-300",
        soft: "bg-rose-100 dark:bg-rose-500/15",
    },
};

export const URGENCY_STYLES = {
    low: {
        bar: "bg-sky-500",
        text: "text-sky-700 dark:text-sky-300",
        soft: "bg-sky-100 dark:bg-sky-500/15",
    },
    medium: {
        bar: "bg-amber-500",
        text: "text-amber-700 dark:text-amber-300",
        soft: "bg-amber-100 dark:bg-amber-500/15",
    },
    high: {
        bar: "bg-orange-500",
        text: "text-orange-700 dark:text-orange-300",
        soft: "bg-orange-100 dark:bg-orange-500/15",
    },
    critical: {
        bar: "bg-red-600",
        text: "text-red-700 dark:text-red-300",
        soft: "bg-red-100 dark:bg-red-500/15",
    },
};

export const percentage = (count, total) =>
    total > 0 ? Math.round((count / total) * 1000) / 10 : 0;

const dayKey = (date) =>
    `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

const buildTrend = (reports, days, rangeStart = null) => {
    const buckets = new Map();
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const start = rangeStart ? new Date(rangeStart) : new Date(today);
    start.setHours(0, 0, 0, 0);
    if (!rangeStart) {
        start.setDate(today.getDate() - (days - 1));
    }

    for (let offset = 0; offset < days; offset += 1) {
        const date = new Date(start);
        date.setDate(start.getDate() + offset);
        buckets.set(dayKey(date), {
            key: dayKey(date),
            label: date.toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
            }),
            count: 0,
        });
    }

    reports.forEach((report) => {
        const created = new Date(report.created_at);
        if (Number.isNaN(created.getTime())) {
            return;
        }
        const bucket = buckets.get(dayKey(created));
        if (bucket) {
            bucket.count += 1;
        }
    });

    return Array.from(buckets.values());
};

const countBy = (reports, getValue, order) => {
    const counts = {};
    order.forEach((key) => {
        counts[key] = 0;
    });

    reports.forEach((report) => {
        const key = getValue(report);
        counts[key] = (counts[key] ?? 0) + 1;
    });

    return counts;
};

const groupBy = (reports, getValue) => {
    const counts = new Map();

    reports.forEach((report) => {
        const key = getValue(report) || "Unassigned";
        counts.set(key, (counts.get(key) ?? 0) + 1);
    });

    return Array.from(counts, ([name, count]) => ({ name, count })).sort(
        (first, second) => second.count - first.count
    );
};

export const filterReportsByRange = (reports, days = 7) => {
    const cutoff = Date.now() - days * 24 * 60 * 60 * 1000;

    return (reports ?? []).filter((report) => {
        const created = new Date(report.created_at).getTime();
        return !Number.isNaN(created) && created >= cutoff;
    });
};

export const filterReportsByDateRange = (reports, from, to) => {
    const start = from ? new Date(from) : null;
    const end = to ? new Date(to) : null;

    if (start) start.setHours(0, 0, 0, 0);
    if (end) end.setHours(23, 59, 59, 999);

    return (reports ?? []).filter((report) => {
        const created = new Date(report.created_at).getTime();

        if (Number.isNaN(created)) return false;
        if (start && created < start.getTime()) return false;
        if (end && created > end.getTime()) return false;

        return true;
    });
};

export const buildReportAnalytics = (reports, days = 7, from = null, to = null) => {
    const inRange =
        from || to
            ? filterReportsByDateRange(reports, from, to)
            : filterReportsByRange(reports, days);

    const statusCounts = countBy(
        inRange,
        (report) => report.status || "unknown",
        STATUS_ORDER
    );
    const urgencyCounts = countBy(
        inRange,
        (report) => report.urgency || "unspecified",
        URGENCY_ORDER
    );

    const responseTimes = inRange
        .filter((report) => report.status_updated_at && report.created_at)
        .map((report) => {
            const start = new Date(report.created_at).getTime();
            const end = new Date(report.status_updated_at).getTime();
            return Number.isNaN(start) || Number.isNaN(end) || end < start
                ? null
                : (end - start) / (60 * 60 * 1000);
        })
        .filter((hours) => hours !== null);

    const avgResponseHours =
        responseTimes.length > 0
            ? Math.round(
                (responseTimes.reduce((sum, hours) => sum + hours, 0) /
                    responseTimes.length) *
                    10
            ) / 10
            : null;

    const handled = inRange.filter(
        (report) => report.status && report.status !== "pending"
    ).length;

    return {
        total: inRange.length,
        statusCounts,
        urgencyCounts,
        trend: buildTrend(inRange, days, from),
        locationCounts: groupBy(inRange, (report) => report.location),
        operatorWorkload: groupBy(inRange, (report) => report.operator_name),
        topReporters: groupBy(inRange, (report) => report.recipient_name),
        handled,
        resolutionRate: percentage(statusCounts.resolved ?? 0, inRange.length),
        avgResponseHours,
    };
};
