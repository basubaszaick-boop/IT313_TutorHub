import { z } from 'zod';

export const bookingSchema = z.object({
  student_id: z
    .string()
    .trim()
    .min(1, 'Student ID is required.')
    .min(5, 'Student ID must contain at least 5 characters.')
    .max(30, 'Student ID is too long.'),

  topic: z
    .string()
    .trim()
    .min(1, 'Topic is required.')
    .min(10, 'Please enter at least 10 characters.')
    .max(300, 'Topic must not exceed 300 characters.'),
});

export type BookingFormValues = z.infer<
  typeof bookingSchema
>;
