import { supabase } from './supabase';

export async function ensureAuthenticated() {
  const { data, error } = await supabase.auth.getSession();

  if (error) {
    throw error;
  }

  if (data.session) {
    return data.session.user;
  }

  const {
    data: authData,
    error: authError,
  } = await supabase.auth.signInAnonymously();

  if (authError) {
    throw authError;
  }

  if (!authData.user) {
    throw new Error('Anonymous authentication failed.');
  }

  return authData.user;
}