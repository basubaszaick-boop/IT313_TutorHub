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
import { useBookings } from '../hooks/useBookings';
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

  const {
    data: bookings = [],
    isPending: isBookingsPending,
    isError: isBookingsError,
    refetch: refetchBookings,
  } = useBookings();

  const isBooked = bookings.some(
    (booking) => booking.session_id === sessionId
  );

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

  const isBookingDisabled =
    isBooked ||
    isFull ||
    isBookingsPending ||
    isBookingsError;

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
        <View style={styles.headerTop}>
          <Text style={styles.category}>
            {session.category}
          </Text>

          {isBooked && (
            <View style={styles.headerBookedBadge}>
              <Ionicons
                name="checkmark-circle"
                size={16}
                color="#15803D"
              />

              <Text style={styles.headerBookedText}>
                Booked
              </Text>
            </View>
          )}
        </View>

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
            <Text style={styles.label}>
              Location
            </Text>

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

      {isBooked && (
        <View style={styles.bookedNotice}>
          <Ionicons
            name="checkmark-circle"
            size={26}
            color="#15803D"
          />

          <View style={styles.noticeContent}>
            <Text style={styles.noticeTitle}>
              You have booked this session
            </Text>

            <Text style={styles.noticeText}>
              You can view and manage your booking
              in the My Bookings tab.
            </Text>
          </View>
        </View>
      )}

      {isBookingsError && (
        <View style={styles.warningBox}>
          <Text style={styles.warningText}>
            Unable to verify your booking status.
            Please try again.
          </Text>

          <Pressable
            style={styles.warningRetry}
            onPress={() => {
              void refetchBookings();
            }}
          >
            <Text style={styles.warningRetryText}>
              Try Again
            </Text>
          </Pressable>
        </View>
      )}

      <Pressable
        disabled={isBookingDisabled}
        accessibilityRole="button"
        accessibilityState={{
          disabled: isBookingDisabled,
        }}
        style={({ pressed }) => [
          styles.bookButton,
          isBookingDisabled &&
            styles.disabledButton,
          isBooked && styles.alreadyBookedButton,
          pressed && styles.pressed,
        ]}
        onPress={() => {
          if (!isBookingDisabled) {
            navigation.navigate('BookingForm', {
              sessionId: session.id,
            });
          }
        }}
      >
        {isBookingsPending ? (
          <ActivityIndicator
            size="small"
            color="#FFFFFF"
          />
        ) : (
          <Ionicons
            name={
              isBooked
                ? 'checkmark-circle'
                : 'calendar-outline'
            }
            size={22}
            color={
              isBooked ? '#15803D' : '#FFFFFF'
            }
          />
        )}

        <Text
          style={[
            styles.buttonText,
            isBooked && styles.alreadyBookedText,
          ]}
        >
          {isBooked
            ? 'Already Booked'
            : isBookingsPending
              ? 'Checking Booking Status...'
              : isBookingsError
                ? 'Booking Status Unavailable'
                : isFull
                  ? 'Session Full'
                  : 'Book Session'}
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

  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 10,
  },

  category: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },

  headerBookedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
  },

  headerBookedText: {
    color: '#15803D',
    fontSize: 12,
    fontWeight: '700',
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
    paddingHorizontal: 12,
  },

  disabledButton: {
    backgroundColor: '#94A3B8',
  },

  alreadyBookedButton: {
    backgroundColor: '#DCFCE7',
    borderWidth: 1,
    borderColor: '#BBF7D0',
  },

  alreadyBookedText: {
    color: '#15803D',
  },

  bookedNotice: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    backgroundColor: '#F0FDF4',
    borderWidth: 1,
    borderColor: '#BBF7D0',
    borderRadius: 12,
    padding: 16,
  },

  noticeContent: {
    flex: 1,
  },

  noticeTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#15803D',
    marginBottom: 5,
  },

  noticeText: {
    fontSize: 13,
    color: '#166534',
    lineHeight: 20,
  },

  warningBox: {
    backgroundColor: '#FEF3C7',
    borderRadius: 12,
    padding: 16,
  },

  warningText: {
    fontSize: 14,
    color: '#92400E',
    lineHeight: 20,
  },

  warningRetry: {
    alignSelf: 'flex-start',
    marginTop: 10,
    paddingVertical: 6,
  },

  warningRetryText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#92400E',
  },

  pressed: {
    opacity: 0.8,
  },

  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
    flexShrink: 1,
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