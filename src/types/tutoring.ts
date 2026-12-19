export type Category =
  | 'Programming'
  | 'Math'
  | 'Science'
  | 'Languages'
  | 'Business';

export type Day =
  | 'Mon'
  | 'Tue'
  | 'Wed'
  | 'Thu'
  | 'Fri'
  | 'Sat'
  | 'Sun';

export interface TutoringSession {
  id: number;
  subject: string;
  tutor: string;
  category: Category;
  description: string;
  day: Day;
  start_time: string;
  end_time: string;
  room: string;
  lat: number;
  lng: number;
  seats: number;
  color: string;
}

export interface Booking {
  id: number;
  user_id: string;
  session_id: number;
  student_id: string;
  topic: string;
  checked_in: boolean;
  created_at: string;
}

export interface BookingFormData {
  student_id: string;
  topic: string;
}

export type CategoryFilter = 'All' | Category;