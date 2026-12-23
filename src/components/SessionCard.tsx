import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import type { TutoringSession } from '../types/tutoring';

interface Props {
  session: TutoringSession;
  booked?: boolean;
  conflict?: boolean;
  onPress?: () => void;
}

export default function SessionCard({
  session,
  booked = false,
  conflict = false,
  onPress,
}: Props) {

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

        <View
          style={[
            styles.subjectIcon,
            { backgroundColor: session.color },
          ]}
        >
          <Text style={styles.subjectInitial}>
            {session.subject.charAt(0).toUpperCase()}
          </Text>
        </View>

        <View style={styles.headerContent}>

          <Text style={styles.subject}>
            {session.subject}
          </Text>

          <Text style={styles.tutor}>
            {session.tutor}
          </Text>

          <View style={styles.badgesRow}>

            {/* CATEGORY BADGE */}

            <View
              style={[
                styles.badge,
                {
                  backgroundColor:
                    session.color + '18',
                },
              ]}
            >
              <Text
                style={[
                  styles.category,
                  { color: session.color },
                ]}
              >
                {session.category}
              </Text>
            </View>

            {/* BOOKED BADGE */}

            {booked && (
              <View style={styles.bookedBadge}>
                <Ionicons
                  name="checkmark-circle"
                  size={14}
                  color="#15803D"
                />

                <Text style={styles.bookedText}>
                  Booked
                </Text>
              </View>
            )}

            {/* SCHEDULE CONFLICT BADGE */}

            {!booked && conflict && (
              <View style={styles.conflictBadge}>
                <Ionicons
                  name="alert-circle-outline"
                  size={14}
                  color="#B91C1C"
                />

                <Text style={styles.conflictText}>
                  Conflict
                </Text>
              </View>
            )}

          </View>
        </View>
      </View>

      <Text
        style={styles.description}
        numberOfLines={2}
        ellipsizeMode="tail"
      >
        {session.description}
      </Text>

      <View style={styles.divider} />

      {/* SESSION SCHEDULE */}

      <View style={styles.infoRow}>
        <Ionicons
          name="time-outline"
          size={17}
          color="#64748B"
        />

        <Text style={styles.info}>
          {session.day} · {session.start_time} - {session.end_time}
        </Text>
      </View>

      {/* SESSION LOCATION */}

      <View style={styles.infoRow}>
        <Ionicons
          name="location-outline"
          size={17}
          color="#64748B"
        />

        <Text style={styles.info}>
          {session.room}
        </Text>
      </View>

      {/* AVAILABLE SEATS */}

      <View style={styles.footer}>
        <View style={styles.infoRow}>
          <Ionicons
            name="people-outline"
            size={17}
            color={
              session.seats > 0
                ? '#16A34A'
                : '#DC2626'
            }
          />

          <Text
            style={[
              styles.seats,
              session.seats <= 0 &&
                styles.fullText,
            ]}
          >
            {session.seats > 0
              ? `${session.seats} seats`
              : 'Session Full'}
          </Text>
        </View>

        <Ionicons
          name="chevron-forward"
          size={20}
          color="#94A3B8"
        />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({

  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderLeftWidth: 5,
    padding: 16,
    marginBottom: 12,

    ...Platform.select({
      android: {
        elevation: 3,
      },

      ios: {
        shadowColor: '#000000',
        shadowOpacity: 0.08,
        shadowRadius: 5,
        shadowOffset: {
          width: 0,
          height: 2,
        },
      },

      default: {
        shadowColor: '#000000',
        shadowOpacity: 0.08,
        shadowRadius: 5,
        shadowOffset: {
          width: 0,
          height: 2,
        },
      },
    }),
  },

  pressed: {
    opacity: 0.8,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },

  subjectIcon: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },

  subjectInitial: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },

  headerContent: {
    flex: 1,
  },

  subject: {
    fontSize: 17,
    fontWeight: '700',
    color: '#0F172A',
  },

  tutor: {
    fontSize: 13,
    color: '#475569',
    marginTop: 4,
  },

  badgesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 8,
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

  bookedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
  },

  bookedText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#15803D',
  },

  conflictBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FEE2E2',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
  },

  conflictText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#B91C1C',
  },

  description: {
    fontSize: 13,
    lineHeight: 20,
    color: '#64748B',
    marginTop: 14,
  },

  divider: {
    height: 1,
    backgroundColor: '#E2E8F0',
    marginVertical: 12,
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

  fullText: {
    color: '#DC2626',
  },

});