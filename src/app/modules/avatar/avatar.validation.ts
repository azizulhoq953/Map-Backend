import { z } from 'zod';

export const avatarZodSchema = z.object({
    body: z.object({
        avatar: z.string({ required_error: 'Avatar is required' }),
        type: z.enum(["Paid", "Free"], { required_error: 'Type is required' }),
    })
});