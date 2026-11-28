import {
    getAcknowledgeVia,
    getAlertChannel,
    getEmergencyCategory,
    getEmailMetrics,
    getGeographicSummary,
    getOperatorPerformance,
    getRecipientPerformance,
    getResponseMetrics,
    getSmsMetrics,
} from "@/services/analyticsService";
import { getReportAnalyticsData } from "@/services/reportService";
import {
    buildReportAnalytics,
    filterReportsByDateRange,
    STATUS_LABELS,
    URGENCY_LABELS,
} from "@/lib/reportAnalytics";

const asRows = (payload) => (Array.isArray(payload?.data) ? payload.data : []);
const asObject = (payload) => payload?.data ?? {};

const tableSection = (heading, columns, rows = []) => ({
    heading,
    columns,
    rows,
});

const keyValueSection = (heading, entries) =>
    tableSection(
        heading,
        [
            { key: "label", label: "Metric" },
            { key: "value", label: "Value" },
        ],
        entries.map(([label, value]) => ({
            label,
            value: value ?? "—",
        }))
    );

const trendSection = (heading, trend) =>
    tableSection(
        heading,
        [
            { key: "label", label: "Date" },
            { key: "count", label: "Count" },
        ],
        trend
    );

const asDate = (value) => {
    if (!value) return null;
    if (value instanceof Date) return value;

    const [year, month, day] = String(value).split("-").map(Number);
    return new Date(year, month - 1, day);
};

const periodLabel = ({ from, to, days }) => {
    const start = asDate(from);
    const end = asDate(to);

    if (!start || !end || Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
        return `Last ${days} days`;
    }

    const format = (date) =>
        date.toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
        });

    return `${format(start)} – ${format(end)}`;
};

const deliveryColumns = [
    { key: "channel", label: "Channel" },
    { key: "sent", label: "Sent" },
    { key: "delivered", label: "Delivered" },
    { key: "failed", label: "Failed" },
    { key: "pending", label: "Pending" },
    { key: "delivery_rate", label: "Delivery rate (%)" },
    { key: "failure_rate", label: "Failure rate (%)" },
];

const incidentColumns = [
    { key: "created_at", label: "Date reported" },
    { key: "title", label: "Emergency type" },
    { key: "location", label: "Location" },
    { key: "urgency", label: "Urgency" },
    { key: "status", label: "Status" },
    { key: "recipient_name", label: "Reported by" },
    { key: "operator_name", label: "Handled by" },
];

const alertSummary = (analytics, email, sms, response, range) => [
    ["Reporting period", periodLabel(range)],
    ["Reports in period", analytics.total],
    ["Handled reports", analytics.handled],
    ["Resolution rate", `${analytics.resolutionRate}%`],
    [
        "Average first response",
        analytics.avgResponseHours === null
            ? "—"
            : `${analytics.avgResponseHours} hours`,
    ],
    ["Email delivery rate", `${email.delivery_rate ?? 0}%`],
    ["SMS delivery rate", `${sms.delivery_rate ?? 0}%`],
    [
        "Average alert response time",
        response.avg_response_time ?? "—",
    ],
    [
        "Average alert resolution time",
        response.avg_resolution_time ?? "—",
    ],
    ["Peak concurrent alerts", response.peak_concurrent_alerts ?? 0],
];

/**
 * Sections for the Alert Reports tab. Some delivery metrics are aggregated by
 * the server for the current year, while the incident list follows the chosen
 * date window.
 */
export const buildAlertReportSections = async ({ from, to, days } = {}) => {
    const [channel, acknowledge, email, sms, categories, response, geographic, reportData] =
        await Promise.all([
            getAlertChannel(),
            getAcknowledgeVia(),
            getEmailMetrics(),
            getSmsMetrics(),
            getEmergencyCategory(),
            getResponseMetrics(),
            getGeographicSummary(),
            getReportAnalyticsData(),
        ]);

    const reports = filterReportsByDateRange(asRows(reportData), from, to);
    const analytics = buildReportAnalytics(reports, days, from, to);
    const emailMetrics = asObject(email);
    const smsMetrics = asObject(sms);
    const responseMetrics = asObject(response);

    return [
        keyValueSection(
            "Report summary",
            alertSummary(analytics, emailMetrics, smsMetrics, responseMetrics, { from, to, days })
        ),
        tableSection(
            "Monthly alert delivery by channel (current year)",
            [
                { key: "month", label: "Month" },
                { key: "inApp", label: "In-App" },
                { key: "sms", label: "SMS" },
                { key: "email", label: "Email" },
            ],
            asRows(channel)
        ),
        tableSection(
            "Acknowledged alerts by channel (all time)",
            [
                { key: "channel", label: "Channel" },
                { key: "acknowledged", label: "Acknowledged" },
            ],
            asRows(acknowledge).map(({ channel: name, acknowledged }) => ({
                channel: name,
                acknowledged,
            }))
        ),
        tableSection("Delivery performance (current year)", deliveryColumns, [
            { channel: "Email", ...emailMetrics },
            { channel: "SMS", ...smsMetrics },
        ]),
        tableSection(
            "Emergency categories (all time)",
            [
                { key: "category", label: "Category" },
                { key: "alerts", label: "Alerts" },
            ],
            asRows(categories)
        ),
        trendSection("Daily report trend", analytics.trend),
        tableSection(
            "Geographic summary (all time)",
            [
                { key: "id", label: "Area ID" },
                { key: "area", label: "Area" },
                { key: "totalAlerts", label: "Total alerts" },
                { key: "activeAlerts", label: "Active" },
                { key: "resolved", label: "Resolved" },
                { key: "responseTime", label: "Avg response" },
                { key: "resolutionTime", label: "Avg resolution" },
                { key: "deliveryRate", label: "Resolution rate" },
            ],
            asRows(geographic)
        ),
        tableSection(
            "Reported incidents",
            incidentColumns,
            reports.map((report) => ({
                ...report,
                created_at: report.created_at
                    ? new Date(report.created_at).toLocaleString()
                    : "—",
                urgency: URGENCY_LABELS[report.urgency] ?? report.urgency ?? "—",
                status: STATUS_LABELS[report.status] ?? report.status ?? "—",
            }))
        ),
    ];
};

/** Sections for the Operator Reports tab. */
export const buildOperatorReportSections = async ({ from, to, days } = {}) => {
    const payload = asObject(await getOperatorPerformance(days, from, to));
    const summary = payload.summary ?? {};

    return [
        keyValueSection("Report summary", [
            ["Reporting period", periodLabel({ from, to, days })],
            ["Total operators", summary.totalOperators ?? 0],
            ["Active operators", summary.activeOperators ?? 0],
            ["Alerts sent", summary.totalAlertsSent ?? 0],
            ["Reports handled", summary.totalReportsHandled ?? 0],
            ["Reports acknowledged", summary.totalAcknowledgedReports ?? 0],
            ["Reports resolved", summary.totalResolvedReports ?? 0],
            ["Alert acknowledgements", summary.totalAlertAcknowledgements ?? 0],
            ["Alert acknowledgement rate", `${summary.alertAcknowledgementRate ?? 0}%`],
            ["Average acknowledgement time", summary.avgAcknowledgementTime ?? "—"],
            ["Average resolution time", summary.avgResolutionTime ?? "—"],
            ["Average alerts per operator", summary.avgAlertsPerOperator ?? 0],
            ["Average reports per operator", summary.avgReportsPerOperator ?? 0],
        ]),
        trendSection("Daily alerts sent", payload.trend ?? []),
        tableSection(
            "Operator performance",
            [
                { key: "operatorId", label: "Operator ID" },
                { key: "name", label: "Name" },
                { key: "status", label: "Status" },
                { key: "alertsSent", label: "Alerts sent" },
                { key: "reportsHandled", label: "Reports handled" },
                { key: "reportsAcknowledged", label: "Reports acknowledged" },
                { key: "reportsResolved", label: "Reports resolved" },
                { key: "alertAcknowledgements", label: "Alert acknowledgements" },
                { key: "alertAcknowledgementRate", label: "Ack rate (%)" },
                { key: "avgAcknowledgementTime", label: "Avg ack time" },
                { key: "avgResolutionTime", label: "Avg resolution time" },
            ],
            payload.operators ?? []
        ),
    ];
};

/** Sections for the User Reports tab. */
export const buildUserReportSections = async ({ from, to, days } = {}) => {
    const payload = asObject(await getRecipientPerformance(days, from, to));
    const summary = payload.summary ?? {};

    return [
        keyValueSection("Report summary", [
            ["Reporting period", periodLabel({ from, to, days })],
            ["Total users", summary.totalRecipients ?? 0],
            ["Alerts received", summary.totalAlertsReceived ?? 0],
            ["Alerts acknowledged", summary.totalAlertsAcknowledged ?? 0],
            ["Pending alerts", summary.totalPendingAlerts ?? 0],
            ["Overall acknowledgement rate", `${summary.overallAcknowledgementRate ?? 0}%`],
            ["Average acknowledgement time", summary.avgAcknowledgementTime ?? "—"],
            ["Reports submitted", summary.totalReportsSubmitted ?? 0],
            ["Feedback submitted", summary.totalFeedbackSubmitted ?? 0],
        ]),
        trendSection("Daily alert acknowledgements", payload.trend ?? []),
        tableSection(
            "User performance",
            [
                { key: "name", label: "Name" },
                { key: "role", label: "Role" },
                { key: "status", label: "Status" },
                { key: "alertsReceived", label: "Alerts received" },
                { key: "alertsAcknowledged", label: "Acknowledged" },
                { key: "pendingAlerts", label: "Pending" },
                { key: "acknowledgementRate", label: "Ack rate (%)" },
                { key: "avgAcknowledgementTime", label: "Avg ack time" },
                { key: "reportsSubmitted", label: "Reports submitted" },
                { key: "feedbackSubmitted", label: "Feedback submitted" },
            ],
            payload.recipients ?? []
        ),
        tableSection(
            "Acknowledgement channels",
            [
                { key: "channel", label: "Channel" },
                { key: "count", label: "Acknowledged" },
            ],
            payload.acknowledgementChannels ?? []
        ),
        tableSection(
            "Top users by acknowledgements",
            [
                { key: "name", label: "Name" },
                { key: "role", label: "Role" },
                { key: "alertsAcknowledged", label: "Acknowledged" },
                { key: "acknowledgementRate", label: "Ack rate (%)" },
            ],
            payload.topByAcknowledged ?? []
        ),
    ];
};

export const REPORT_TYPES = {
    alerts: {
        title: "Alert report",
        reportName: "alert-report",
        subtitle: "Alert delivery, acknowledgement and incident analytics",
        buildSections: buildAlertReportSections,
    },
    operators: {
        title: "Operator report",
        reportName: "operator-report",
        subtitle: "Operator workload, assignment status and response performance",
        buildSections: buildOperatorReportSections,
    },
    users: {
        title: "User report",
        reportName: "user-report",
        subtitle: "User submissions, alert acknowledgement and location insights",
        buildSections: buildUserReportSections,
    },
};
