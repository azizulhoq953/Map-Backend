import { z } from "zod";

export const GoalValidationSchema = z.object({
    body: z.object({
        title: z.string({ required_error: "Title is required" }).nonempty("Empty Title not accepted"),
        date: z.string({ required_error: "Date is required" }),
        time: z.string({ required_error: "Time is required" }),
        details: z.string({ required_error: "Details are required" })
    })
});