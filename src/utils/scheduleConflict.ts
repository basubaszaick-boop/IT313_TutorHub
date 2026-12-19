import type { TutoringSession } from '../types/tutoring';

export function timeToMinutes(time: string): number {
  const [hours, minutes] = time.split(':').map(Number);

  return hours * 60 + minutes;
}

export function hasScheduleConflict(
  first: TutoringSession,
  second: TutoringSession
): boolean {
  if (first.day !== second.day) {
    return false;
  }

  const firstStart = timeToMinutes(first.start_time);
  const firstEnd = timeToMinutes(first.end_time);

  const secondStart = timeToMinutes(second.start_time);
  const secondEnd = timeToMinutes(second.end_time);

  return (
    firstStart < secondEnd &&
    secondStart < firstEnd
  );
}