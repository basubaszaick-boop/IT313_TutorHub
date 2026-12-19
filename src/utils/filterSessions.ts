import {
  CategoryFilter,
  TutoringSession,
} from '../types/tutoring';

export function filterSessions(
  sessions: TutoringSession[],
  search: string,
  category: CategoryFilter
): TutoringSession[] {
  const query = search.trim().toLowerCase();

  return sessions.filter((session) => {
    const matchesCategory =
      category === 'All' || session.category === category;

    const matchesSearch =
      session.subject.toLowerCase().includes(query) ||
      session.tutor.toLowerCase().includes(query) ||
      session.room.toLowerCase().includes(query);

    return matchesCategory && matchesSearch;
  });
}