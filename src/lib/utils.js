import { clsx } from "clsx";
import { twMerge } from "tailwind-merge"

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export const normalizeList = (data) => (Array.isArray(data) ? data : data?.data ?? []);

export const formatFullName = (person) => {
    if (!person) return "";

    const middleName = typeof person.middle_name === "string"
        ? person.middle_name.trim()
        : "";
    const middleInitial = middleName
        ? (middleName.endsWith(".") ? middleName : `${middleName.charAt(0).toUpperCase()}.`)
        : "";

    return [person.first_name, middleInitial, person.last_name]
        .filter(Boolean)
        .join(" ");
};
