import { supabase } from '../lib/supabase';
import type { TutoringSession } from '../types/tutoring';

export async function fetchSessions(): Promise<TutoringSession[]> {
  const { data, error } = await supabase
    .from('sessions')
    .select('*')
    .order('id', { ascending: true });

  if (error) {
    throw error;
  }

  return data as TutoringSession[];
}

export async function fetchSessionById(
  sessionId: number
): Promise<TutoringSession> {
  const { data, error } = await supabase
    .from('sessions')
    .select('*')
    .eq('id', sessionId)
    .single();

  if (error) {
    throw error;
  }

  return data as TutoringSession;
}