import { createBrowserRouter } from "react-router-dom";
import { lazy, Suspense } from "react";
import App from "@/App";
import Sidebar from "@/components/layout/sidebar/Sidebar";
import Logout from "@/pages/auth/Logout";
import PageLoader from "@/components/common/PageLoader";

import AuthProtector from "@/route/guard/AuthProtector";
import { routeImports } from "@/route/routePrefetch";

const Login = lazy(() => import("@/pages/auth/LoginForm"));
const NotFound = lazy(() => import("@/pages/errors/NotFound"));

const Dashboard = lazy(routeImports.dashboard);
const Emergency = lazy(routeImports.emergency);
const SentAlerts = lazy(routeImports.sentAlerts);
const ReportedIncidents = lazy(routeImports.reportedIncidents);
const AlertForm = lazy(routeImports.alertForm);
const Recipients = lazy(routeImports.recipients);
const Masterlist = lazy(routeImports.masterlist);
const MasterlistForm = lazy(routeImports.masterlistForm);
const Operator = lazy(routeImports.operator);
const OperatorDetails = lazy(routeImports.operatorDetails);
const Analytics = lazy(routeImports.analytics);
const Feedback = lazy(routeImports.feedback);
const UserLogs = lazy(routeImports.userLogs);
const Settings = lazy(routeImports.settings);
const AccessRequestTable = lazy(routeImports.accessRequests);

const withSuspense = (Component) => (
    <Suspense fallback={<PageLoader />}>
        <Component />
    </Suspense>
);

export const router = createBrowserRouter([
    {
        path: "/",
        element: <App />,
        children: [
            {
                index: true,
                element: withSuspense(Login)
            },
        ],
    },
    {
        element: <AuthProtector />,
        children: [
            {
                element: <Sidebar />,
                children: [
                    { path: "dashboard", element: withSuspense(Dashboard), handle: { crumb: () => "Dashboard" } },
                    {
                        path: "emergency", handle: { crumb: () => "Emergency Categries" },
                        children: [
                            { index: true, element: withSuspense(Emergency) },
                            { path: "new-alert", element: withSuspense(AlertForm), handle: { crumb: () => "New Alerts" } }
                        ],
                    },
                    { path: "sent-alerts", element: withSuspense(SentAlerts), handle: { crumb: () => "Sent Alerts" } },
                    { path: "reported-incidents", element: withSuspense(ReportedIncidents), handle: { crumb: () => "Reported Incidents" } },
                    { path: "recipients", element: withSuspense(Recipients), handle: { crumb: () => "Recipients" } },
                    {
                        path: "user-masterlist", handle: { crumb: () => "User Masterlist" },
                        children: [
                            { index: true, element: withSuspense(Masterlist) },
                            { path: "new", element: withSuspense(MasterlistForm), handle: { crumb: () => "New Masterlist" } }
                        ],
                    },
                    {
                        path: "operator", handle: { crumb: () => "Operators" },
                        children: [
                            { index: true, element: withSuspense(Operator) },
                            { path: ":id", element: withSuspense(OperatorDetails), handle: { crumb: (params) => `Operator ${params.id}` } },
                        ],
                    },
                    {
                        path: "report-analytics",
                        handle: { crumb: () => "Report and Analytics" },
                        children: [
                            { index: true, element: withSuspense(Analytics) },
                            { path: "alerts", element: withSuspense(Analytics), handle: { crumb: () => "Alert Reports" } },
                            { path: "operators", element: withSuspense(Analytics), handle: { crumb: () => "Operator Reports" } },
                            { path: "users", element: withSuspense(Analytics), handle: { crumb: () => "User Reports" } },
                        ],
                    },
                    { path: "feedback", element: withSuspense(Feedback), handle: { crumb: () => "Feedback" } },
                    { path: "user-logs", element: withSuspense(UserLogs), handle: { crumb: () => "User Logs" } },
                    { path: "settings", element: withSuspense(Settings), handle: { crumb: () => "System Settings" } },
                    { path: "logout", element: <Logout /> },
                    { path: "access-requests", element: withSuspense(AccessRequestTable) }
                ],
            }
        ],
    },
    {
        path: "*",
        element: withSuspense(NotFound)
    },
]);
