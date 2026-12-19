import { supabase } from './supabase';

export async function ensureAuthenticated() {
  const { data, error } =
    await supabase.auth.getSession();

  if (error) {
    throw error;
  }

  const user = data.session?.user;

  if (!user || user.is_anonymous) {
    throw new Error(
      'Please sign in to your TutorHub account.'
    );
  }

  return user;
}