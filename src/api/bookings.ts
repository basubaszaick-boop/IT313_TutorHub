import { supabase } from '../lib/supabase';
import { ensureAuthenticated } from '../lib/auth';
import { hasScheduleConflict } from '../utils/scheduleConflict';

import type {
  Booking,
  BookingFormData,
  TutoringSession,
} from '../types/tutoring';

export type BookingWithSession = Booking & {
  session: TutoringSession;
};

export type CreateBookingInput = BookingFormData & {
  session_id: number;
};

// Fetch the current user's bookings
export async function fetchBookings(): Promise<
  BookingWithSession[]
> {
  const user = await ensureAuthenticated();

  const { data, error } = await supabase
    .from('bookings')
    .select('*, session:sessions(*)')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false });

  if (error) {
    throw error;
  }

  return data as BookingWithSession[];
}

// Create a new booking
export async function createBooking(
  input: CreateBookingInput
): Promise<Booking> {
  const user = await ensureAuthenticated();

  // Fetch the selected session
  const {
    data: selectedSession,
    error: sessionError,
  } = await supabase
    .from('sessions')
    .select('*')
    .eq('id', input.session_id)
    .single();

  if (sessionError) {
    throw sessionError;
  }

  if (!selectedSession) {
    throw new Error('Session not found.');
  }

  const session = selectedSession as TutoringSession;

  // Fetch existing bookings
  const existingBookings = await fetchBookings();

  // Prevent duplicate bookings
  const alreadyBooked = existingBookings.some(
    (booking) =>
      booking.session_id === input.session_id
  );

  if (alreadyBooked) {
    throw new Error(
      'You have already booked this session.'
    );
  }

  // Prevent booking a full session
  if (session.seats <= 0) {
    throw new Error(
      'This session is already full.'
    );
  }

  // Check for overlapping schedules
  const conflictingBooking = existingBookings.find(
    (booking) =>
      hasScheduleConflict(
        session,
        booking.session
      )
  );

  if (conflictingBooking) {
    const conflict = conflictingBooking.session;

    throw new Error(
      `Schedule Conflict: This session overlaps with your existing ${conflict.subject} booking on ${conflict.day}, ${conflict.start_time} - ${conflict.end_time}. Please choose another session.`
    );
  }

  // Save the booking to Supabase
  const { data, error } = await supabase
    .from('bookings')
    .insert({
      user_id: user.id,
      session_id: input.session_id,
      student_id: input.student_id,
      topic: input.topic,
      checked_in: false,
    })
    .select()
    .single();

  if (error) {
    if (error.code === '23505') {
      throw new Error(
        'You have already booked this session.'
      );
    }

    throw error;
  }

  return data as Booking;
}

// Cancel an existing booking
export async function cancelBooking(
  bookingId: number
): Promise<void> {
  const user = await ensureAuthenticated();

  const { error } = await supabase
    .from('bookings')
    .delete()
    .eq('id', bookingId)
    .eq('user_id', user.id)
    .select('id')
    .single();

  if (error) {
    throw error;
  }
}

// Update the booking check-in status
export async function checkInBooking(
  bookingId: number
): Promise<Booking> {
  const user = await ensureAuthenticated();

  const { data, error } = await supabase
    .from('bookings')
    .update({
      checked_in: true,
    })
    .eq('id', bookingId)
    .eq('user_id', user.id)
    .select()
    .single();

  if (error) {
    throw error;
  }

  return data as Booking;
}