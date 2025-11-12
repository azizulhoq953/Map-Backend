import { z } from 'zod';
import { checkValidID } from '../../../shared/checkValidID';

export const LikeZodSchema = z.object({
    body: z.object({
        post: checkValidID("Post ID is required")
    })
});