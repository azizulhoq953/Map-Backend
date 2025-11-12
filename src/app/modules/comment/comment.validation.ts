import { z } from "zod"
import { checkValidID } from "../../../shared/checkValidID";

export const CommentZodSchema = z.object({
    body: z.object({
        post: checkValidID("Post ID is required"),
        text: z.string().optional(),
        image: z.string().optional(),
        icon: z.string().optional()
    })  
});