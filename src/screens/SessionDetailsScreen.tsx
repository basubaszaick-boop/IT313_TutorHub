import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { useSession } from '../hooks/useSessions';
import type { SessionsStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<
  SessionsStackParamList,
  'SessionDetails'
>;

export default function SessionDetailsScreen({
  route,
  navigation,
}: Props) {
  const { sessionId } = route.params;

  const {
    data: session,
    isPending,
    isError,
    error,
    refetch,
  } = useSession(sessionId);

  if (isPending) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator
          size="large"
          color="#2563EB"
        />

        <Text style={styles.statusText}>
          Loading session details...
        </Text>
      </View>
    );
  }

  if (isError || !session) {
    return (
      <View style={styles.centerContainer}>
        <Ionicons
          name="cloud-offline-outline"
          size={56}
          color="#94A3B8"
        />

        <Text style={styles.errorTitle}>
          Unable to load session
        </Text>

        <Text style={styles.statusText}>
          {error?.message || 'Session not found.'}
        </Text>

        <Pressable
          style={styles.retryButton}
          onPress={() => {
            void refetch();
          }}
        >
          <Text style={styles.buttonText}>
            Try Again
          </Text>
        </Pressable>
      </View>
    );
  }

  const isFull = session.seats <= 0;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View
        style={[
          styles.headerCard,
          { backgroundColor: session.color },
        ]}
      >
        <Text style={styles.category}>
          {session.category}
        </Text>

        <Text style={styles.subject}>
          {session.subject}
        </Text>

        <View style={styles.tutorRow}>
          <Ionicons
            name="person-circle-outline"
            size={24}
            color="#FFFFFF"
          />

          <Text style={styles.tutor}>
            {session.tutor}
          </Text>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>
          About this session
        </Text>

        <Text style={styles.description}>
          {session.description}
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>
          Session Information
        </Text>

        <View style={styles.infoRow}>
          <Ionicons
            name="calendar-outline"
            size={24}
            color="#2563EB"
          />

          <View style={styles.infoContent}>
            <Text style={styles.label}>Day</Text>
            <Text style={styles.value}>
              {session.day}
            </Text>
          </View>
        </View>

        <View style={styles.infoRow}>
          <Ionicons
            name="time-outline"
            size={24}
            color="#2563EB"
          />

          <View style={styles.infoContent}>
            <Text style={styles.label}>Time</Text>
            <Text style={styles.value}>
              {session.start_time} - {session.end_time}
            </Text>
          </View>
        </View>

        <View style={styles.infoRow}>
          <Ionicons
            name="location-outline"
            size={24}
            color="#2563EB"
          />

          <View style={styles.infoContent}>
            <Text style={styles.label}>Location</Text>
            <Text style={styles.value}>
              {session.room}
            </Text>
          </View>
        </View>

        <View style={styles.infoRow}>
          <Ionicons
            name="people-outline"
            size={24}
            color="#2563EB"
          />

          <View style={styles.infoContent}>
            <Text style={styles.label}>
              Available Seats
            </Text>

            <Text
              style={[
                styles.value,
                {
                  color: isFull
                    ? '#DC2626'
                    : '#16A34A',
                },
              ]}
            >
              {session.seats} seats available
            </Text>
          </View>
        </View>
      </View>

      <Pressable
        disabled={isFull}
        style={({ pressed }) => [
          styles.bookButton,
          isFull && styles.disabledButton,
          pressed && styles.pressed,
        ]}
        onPress={() =>
          navigation.navigate('BookingForm', {
            sessionId: session.id,
          })
        }
      >
        <Ionicons
          name="calendar-outline"
          size={22}
          color="#FFFFFF"
        />

        <Text style={styles.buttonText}>
          {isFull ? 'Session Full' : 'Book Session'}
        </Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },

  content: {
    padding: 20,
    paddingBottom: 32,
    gap: 16,
  },

  headerCard: {
    padding: 24,
    borderRadius: 18,
  },

  category: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 10,
  },

  subject: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: 'bold',
  },

  tutorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 14,
  },

  tutor: {
    color: '#FFFFFF',
    fontSize: 16,
    flex: 1,
  },

  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 20,
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#0F172A',
    marginBottom: 16,
  },

  description: {
    fontSize: 15,
    lineHeight: 24,
    color: '#475569',
  },

  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: 20,
  },

  infoContent: {
    flex: 1,
  },

  label: {
    color: '#64748B',
    fontSize: 13,
    marginBottom: 4,
  },

  value: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0F172A',
  },

  bookButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#2563EB',
    borderRadius: 12,
    paddingVertical: 16,
  },

  disabledButton: {
    backgroundColor: '#94A3B8',
  },

  pressed: {
    opacity: 0.8,
  },

  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },

  centerContainer: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },

  statusText: {
    color: '#64748B',
    fontSize: 15,
    textAlign: 'center',
    marginTop: 12,
  },

  errorTitle: {
    color: '#0F172A',
    fontSize: 20,
    fontWeight: 'bold',
    marginTop: 16,
  },

  retryButton: {
    backgroundColor: '#2563EB',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 10,
    marginTop: 20,
  },
});