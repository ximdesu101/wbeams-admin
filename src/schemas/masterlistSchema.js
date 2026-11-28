import { z } from "zod";

const psgcCode = z.object(
    {
        code: z.string().min(1, "Code is required"),
        name: z.string().min(1, "Name is required"),
    },
    { error: "This field is required" }
);

export const masterlistSchema = z
    .object({
        id_number: z.string().min(1, "User ID is required"),
        first_name: z.string().min(1, "First name is required"),
        middle_name: z
            .string()
            .max(150, "Middle name must not exceed 150 characters")
            .optional()
            .or(z.literal("")),
        last_name: z.string().min(1, "Last name is required"),
        address: z.object({
            region: psgcCode,
            province: psgcCode.nullable(),
            city_municipality: psgcCode,
            barangay: psgcCode,
            street: z
                .string()
                .min(1, "Street address is required")
                .max(255, "Street address must not exceed 255 characters"),
        }),
        role: z.enum(["student", "faculty", "staff"], {
            errorMap: () => ({ message: "Please select a valid role" }),
        }),
        student_program: z.string().nullable().optional(),
        student_year: z.string().nullable().optional(),
    })
    .superRefine((data, ctx) => {
        if (data.role === "student") {
            if (!data.student_program) {
                ctx.addIssue({
                    code: z.ZodIssueCode.custom,
                    path: ["student_program"],
                    message: "Student program is required",
                });
            }
            if (!data.student_year) {
                ctx.addIssue({
                    code: z.ZodIssueCode.custom,
                    path: ["student_year"],
                    message: "Student year is required",
                });
            }
        }
    });
