// Shared presentation metadata for the admin role-performance analytics tabs.
// Values match the status keys returned by the role-performance endpoints.

export { percentage, STATUS_LABELS, STATUS_ORDER, STATUS_STYLES } from "./reportAnalytics";

export const OPERATOR_STATUS_ORDER = ["active", "inactive", "expired", "deactivated"];

export const OPERATOR_STATUS_LABELS = {
    active: "Active",
    inactive: "Pending Activation",
    expired: "Expired",
    deactivated: "Deactivated",
};

export const OPERATOR_STATUS_STYLES = {
    active: {
        bar: "bg-emerald-500",
        text: "text-emerald-700 dark:text-emerald-300",
        soft: "bg-emerald-100 dark:bg-emerald-500/15",
    },
    inactive: {
        bar: "bg-amber-500",
        text: "text-amber-700 dark:text-amber-300",
        soft: "bg-amber-100 dark:bg-amber-500/15",
    },
    expired: {
        bar: "bg-orange-500",
        text: "text-orange-700 dark:text-orange-300",
        soft: "bg-orange-100 dark:bg-orange-500/15",
    },
    deactivated: {
        bar: "bg-rose-500",
        text: "text-rose-700 dark:text-rose-300",
        soft: "bg-rose-100 dark:bg-rose-500/15",
    },
};

export const ACKNOWLEDGEMENT_ORDER = ["acknowledged", "pending"];

export const ACKNOWLEDGEMENT_LABELS = {
    acknowledged: "Acknowledged",
    pending: "Unacknowledged",
};

export const ACKNOWLEDGEMENT_STYLES = {
    acknowledged: {
        bar: "bg-emerald-500 dark:bg-emerald-400",
    },
    pending: {
        bar: "bg-amber-500 dark:bg-amber-400",
    },
};

export const RECIPIENT_ROLE_ORDER = ["student", "faculty", "staff", "other"];

export const RECIPIENT_ROLE_LABELS = {
    student: "Students",
    faculty: "Faculty",
    staff: "Staff",
    other: "Other",
};

export const RECIPIENT_ROLE_STYLES = {
    student: { bar: "bg-blue-500 dark:bg-blue-400" },
    faculty: { bar: "bg-violet-500 dark:bg-violet-400" },
    staff: { bar: "bg-sky-500 dark:bg-sky-400" },
    other: { bar: "bg-slate-400 dark:bg-slate-500" },
};

export const RECIPIENT_STATUS_STYLES = {
    active: {
        text: "text-emerald-700 dark:text-emerald-300",
        soft: "bg-emerald-100 dark:bg-emerald-500/15",
    },
    deactivated: {
        text: "text-slate-700 dark:text-slate-300",
        soft: "bg-slate-100 dark:bg-slate-500/15",
    },
};
