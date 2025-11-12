import { z } from 'zod';

const createAdminZodSchema = z.object({
    body: z.object({
        name: z.string({ required_error: 'Name is required' }),
        email: z.string({ required_error: 'Email is required' }),
        password: z.string({ required_error: 'Password is required' }),
        confirmPassword: z.string({ required_error: 'Confirm Password is required' }),
    })
});

export const UserValidation = { createAdminZodSchema };  