import { z } from 'zod';

export const bookingSchema = z.object({
  student_id: z
    .string()
    .trim()
    .regex(
      /^\d{10}$/,
      'Student ID must contain exactly 10 digits.'
    ),

  topic: z
    .string()
    .trim()
    .min(5, 'Topic must contain at least 5 characters.')
    .max(300, 'Topic must not exceed 300 characters.'),
});

export type BookingFormValues = z.infer<
  typeof bookingSchema
>;