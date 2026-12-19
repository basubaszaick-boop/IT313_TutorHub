import { useQuery } from '@tanstack/react-query';
import {
  fetchSessions,
  fetchSessionById,
} from '../api/sessions';

export function useSessions() {
  return useQuery({
    queryKey: ['sessions'],
    queryFn: fetchSessions,
    staleTime: 1000 * 60,
  });
}

export function useSession(sessionId: number) {
  return useQuery({
    queryKey: ['sessions', sessionId],
    queryFn: () => fetchSessionById(sessionId),
    enabled: Number.isInteger(sessionId) && sessionId > 0,
    staleTime: 1000 * 60,
  });
}