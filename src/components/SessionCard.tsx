import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { TutoringSession } from '../types/tutoring';

interface Props {
  session: TutoringSession;
  onPress?: () => void;
}

export default function SessionCard({ session, onPress }: Props) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        { borderLeftColor: session.color },
        pressed && styles.pressed,
      ]}
    >
      <View style={styles.header}>
        <Text style={styles.subject}>{session.subject}</Text>

        <View
          style={[
            styles.badge,
            { backgroundColor: session.color + '18' },
          ]}
        >
          <Text style={[styles.category, { color: session.color }]}>
            {session.category}
          </Text>
        </View>
      </View>

      <Text style={styles.tutor}>{session.tutor}</Text>

      <View style={styles.infoRow}>
        <Ionicons name="time-outline" size={17} color="#64748B" />
        <Text style={styles.info}>
          {session.day} · {session.start_time} - {session.end_time}
        </Text>
      </View>

      <View style={styles.infoRow}>
        <Ionicons name="location-outline" size={17} color="#64748B" />
        <Text style={styles.info}>{session.room}</Text>
      </View>

      <View style={styles.footer}>
        <View style={styles.infoRow}>
          <Ionicons name="people-outline" size={17} color="#16A34A" />
          <Text style={styles.seats}>
            {session.seats} seats
          </Text>
        </View>

        <Ionicons name="chevron-forward" size={20} color="#94A3B8" />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderLeftWidth: 5,
    padding: 16,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000000',
    shadowOpacity: 0.08,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 2 },
  },
  pressed: {
    opacity: 0.8,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  subject: {
    fontSize: 17,
    fontWeight: '700',
    color: '#0F172A',
    flex: 1,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
  },
  category: {
    fontSize: 11,
    fontWeight: '600',
  },
  tutor: {
    fontSize: 14,
    color: '#475569',
    marginTop: 6,
    marginBottom: 12,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    marginBottom: 6,
  },
  info: {
    fontSize: 13,
    color: '#64748B',
    flexShrink: 1,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  seats: {
    fontSize: 13,
    color: '#16A34A',
    fontWeight: '600',
  },
});