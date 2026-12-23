export const routeImports = {
    dashboard: () => import("@/pages/dashboard/Dashboard"),
    emergency: () => import("@/pages/emergency/Emergency"),
    sentAlerts: () => import("@/pages/sentAlerts/SentAlerts"),
    reportedIncidents: () => import("@/pages/reportedIncidents/ReportedIncidents"),
    alertForm: () => import("@/pages/emergency/layouts/alert/AlertForm"),
    recipients: () => import("@/pages/users/recipient/Recipients"),
    masterlist: () => import("@/pages/users/masterlist/Masterlist"),
    masterlistForm: () => import("@/pages/users/masterlist/layouts/MasterlistForm"),
    operator: () => import("@/pages/operator/Operator"),
    operatorDetails: () => import("@/pages/operator/layouts/OperatorDetails"),
    analytics: () => import("@/pages/analytics/Analytics"),
    feedback: () => import("@/pages/feedback/Feedback"),
    userLogs: () => import("@/pages/audits/UserLogs"),
    settings: () => import("@/pages/settings/Settings"),
    accessRequests: () => import("@/pages/notification/AccessRequestTable"),
};

const routePrefetchers = {
    "/dashboard": routeImports.dashboard,
    "/emergency": routeImports.emergency,
    "/sent-alerts": routeImports.sentAlerts,
    "/reported-incidents": routeImports.reportedIncidents,
    "/recipients": routeImports.recipients,
    "/user-masterlist": routeImports.masterlist,
    "/operator": routeImports.operator,
    "/report-analytics": routeImports.analytics,
    "/feedback": routeImports.feedback,
    "/user-logs": routeImports.userLogs,
    "/settings": routeImports.settings,
    "/access-requests": routeImports.accessRequests,
};

const prefetched = new Set();

export function prefetchRoute(path) {
    const importer = routePrefetchers[path];
    if (!importer || prefetched.has(path)) return;
    prefetched.add(path);
    void importer();
}
