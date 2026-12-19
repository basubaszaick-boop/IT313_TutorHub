import {
  ActivityIndicator,
  Alert,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import {
  useBookings,
  useCancelBooking,
} from '../hooks/useBookings';

import type { BookingWithSession } from '../api/bookings';

export default function MyBookingsScreen() {
  const {
    data: bookings = [],
    isPending,
    isError,
    error,
    isRefetching,
    refetch,
  } = useBookings();

  const cancelMutation = useCancelBooking();

  const handleCancelBooking = (
    booking: BookingWithSession
  ) => {
    if (cancelMutation.isPending) {
      return;
    }

    Alert.alert(
      'Cancel Booking',
      `Are you sure you want to cancel your ${booking.session.subject} booking? Your reserved seat will become available to other students.`,
      [
        {
          text: 'Keep Booking',
          style: 'cancel',
        },
        {
          text: 'Yes, Cancel',
          style: 'destructive',
          onPress: () => {
            cancelMutation.mutate(booking.id, {
              onSuccess: () => {
                Alert.alert(
                  'Booking Cancelled',
                  'Your booking has been cancelled successfully. The reserved seat has been restored.'
                );
              },

              onError: (error) => {
                Alert.alert(
                  'Cancellation Failed',
                  error.message ||
                    'Unable to cancel your booking. Please try again.'
                );
              },
            });
          },
        },
      ]
    );
  };

  const renderBooking = ({
    item,
  }: {
    item: BookingWithSession;
  }) => {
    const isCancelling =
      cancelMutation.isPending &&
      cancelMutation.variables === item.id;

    return (
      <View style={styles.bookingCard}>
        <View style={styles.cardHeader}>
          <View
            style={[
              styles.subjectIcon,
              { backgroundColor: item.session.color },
            ]}
          >
            <Text style={styles.subjectInitial}>
              {item.session.subject.charAt(0)}
            </Text>
          </View>

          <View style={styles.subjectContainer}>
            <Text style={styles.subject}>
              {item.session.subject}
            </Text>

            <Text style={styles.tutor}>
              {item.session.tutor}
            </Text>
          </View>
        </View>

        <View style={styles.divider} />

        <View style={styles.infoRow}>
          <Ionicons
            name="calendar-outline"
            size={20}
            color="#2563EB"
          />

          <Text style={styles.infoText}>
            {item.session.day} · {item.session.start_time}
            {' - '}
            {item.session.end_time}
          </Text>
        </View>

        <View style={styles.infoRow}>
          <Ionicons
            name="location-outline"
            size={20}
            color="#2563EB"
          />

          <Text style={styles.infoText}>
            {item.session.room}
          </Text>
        </View>

        <View style={styles.infoRow}>
          <Ionicons
            name="id-card-outline"
            size={20}
            color="#2563EB"
          />

          <Text style={styles.infoText}>
            Student ID: {item.student_id}
          </Text>
        </View>

        <View style={styles.topicContainer}>
          <Text style={styles.topicLabel}>
            Requested Topic
          </Text>

          <Text style={styles.topicText}>
            {item.topic}
          </Text>
        </View>

        <View style={styles.statusRow}>
          <View style={styles.bookedBadge}>
            <Ionicons
              name="checkmark-circle"
              size={16}
              color="#15803D"
            />

            <Text style={styles.bookedText}>
              Booked
            </Text>
          </View>

          <View
            style={[
              styles.checkInBadge,
              item.checked_in &&
                styles.checkedInBadge,
            ]}
          >
            <Text
              style={[
                styles.checkInText,
                item.checked_in &&
                  styles.checkedInText,
              ]}
            >
              {item.checked_in
                ? 'Checked In'
                : 'Not Checked In'}
            </Text>
          </View>
        </View>

        {!item.checked_in && (
          <Pressable
            disabled={cancelMutation.isPending}
            style={({ pressed }) => [
              styles.cancelButton,
              cancelMutation.isPending &&
                styles.disabledButton,
              pressed && styles.pressed,
            ]}
            onPress={() =>
              handleCancelBooking(item)
            }
          >
            {isCancelling ? (
              <ActivityIndicator
                size="small"
                color="#DC2626"
              />
            ) : (
              <Ionicons
                name="trash-outline"
                size={20}
                color="#DC2626"
              />
            )}

            <Text style={styles.cancelButtonText}>
              {isCancelling
                ? 'Cancelling...'
                : 'Cancel Booking'}
            </Text>
          </Pressable>
        )}

        {item.checked_in && (
          <View style={styles.completedNotice}>
            <Ionicons
              name="information-circle-outline"
              size={18}
              color="#15803D"
            />

            <Text style={styles.completedNoticeText}>
              Checked-in bookings cannot be cancelled.
            </Text>
          </View>
        )}
      </View>
    );
  };

  return (
    <SafeAreaView
      style={styles.container}
      edges={['top']}
    >
      <View style={styles.header}>
        <Text style={styles.title}>
          My Bookings
        </Text>

        <Text style={styles.subtitle}>
          Manage your tutoring sessions
        </Text>
      </View>

      {isPending ? (
        <View style={styles.center}>
          <ActivityIndicator
            size="large"
            color="#2563EB"
          />

          <Text style={styles.statusText}>
            Loading your bookings...
          </Text>
        </View>
      ) : isError && bookings.length === 0 ? (
        <View style={styles.center}>
          <Ionicons
            name="cloud-offline-outline"
            size={56}
            color="#94A3B8"
          />

          <Text style={styles.emptyTitle}>
            Unable to load bookings
          </Text>

          <Text style={styles.statusText}>
            {error?.message ||
              'Please check your connection.'}
          </Text>

          <Pressable
            style={styles.retryButton}
            onPress={() => {
              void refetch();
            }}
          >
            <Text style={styles.retryText}>
              Try Again
            </Text>
          </Pressable>
        </View>
      ) : (
        <>
          <View style={styles.resultsHeader}>
            <Text style={styles.resultsText}>
              {bookings.length}{' '}
              {bookings.length === 1
                ? 'booking'
                : 'bookings'}
            </Text>
          </View>

          {isError && (
            <Text style={styles.refreshError}>
              Refresh failed. Showing previously
              loaded bookings.
            </Text>
          )}

          <FlatList
            data={bookings}
            keyExtractor={(item) =>
              String(item.id)
            }
            renderItem={renderBooking}
            refreshing={isRefetching}
            onRefresh={() => {
              void refetch();
            }}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={[
              styles.listContent,
              bookings.length === 0 &&
                styles.emptyList,
            ]}
            ListEmptyComponent={
              <View style={styles.center}>
                <Ionicons
                  name="calendar-outline"
                  size={64}
                  color="#94A3B8"
                />

                <Text style={styles.emptyTitle}>
                  No bookings yet
                </Text>

                <Text style={styles.statusText}>
                  Book a tutoring session to see
                  it here.
                </Text>
              </View>
            }
          />
        </>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },

  header: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 20,
  },

  title: {
    fontSize: 30,
    fontWeight: 'bold',
    color: '#0F172A',
  },

  subtitle: {
    fontSize: 15,
    color: '#64748B',
    marginTop: 4,
  },

  resultsHeader: {
    paddingHorizontal: 20,
    marginBottom: 12,
  },

  resultsText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#64748B',
  },

  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 24,
    gap: 16,
  },

  bookingCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 18,
  },

  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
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

  subjectContainer: {
    flex: 1,
  },

  subject: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#0F172A',
  },

  tutor: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 4,
  },

  divider: {
    height: 1,
    backgroundColor: '#E2E8F0',
    marginVertical: 16,
  },

  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 12,
  },

  infoText: {
    flex: 1,
    fontSize: 14,
    color: '#475569',
  },

  topicContainer: {
    backgroundColor: '#F1F5F9',
    borderRadius: 10,
    padding: 12,
    marginTop: 4,
  },

  topicLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748B',
    marginBottom: 6,
  },

  topicText: {
    fontSize: 15,
    color: '#0F172A',
  },

  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 16,
  },

  bookedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
  },

  bookedText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#15803D',
  },

  checkInBadge: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
  },

  checkInText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#92400E',
  },

  checkedInBadge: {
    backgroundColor: '#DCFCE7',
  },

  checkedInText: {
    color: '#15803D',
  },

  cancelButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: '#FCA5A5',
    backgroundColor: '#FEF2F2',
    borderRadius: 10,
    paddingVertical: 12,
    marginTop: 18,
  },

  cancelButtonText: {
    color: '#DC2626',
    fontSize: 14,
    fontWeight: '600',
  },

  disabledButton: {
    opacity: 0.5,
  },

  pressed: {
    opacity: 0.7,
  },

  completedNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#F0FDF4',
    padding: 12,
    borderRadius: 10,
    marginTop: 16,
  },

  completedNoticeText: {
    flex: 1,
    fontSize: 12,
    color: '#15803D',
  },

  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },

  emptyList: {
    flexGrow: 1,
  },

  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#0F172A',
    marginTop: 16,
    textAlign: 'center',
  },

  statusText: {
    fontSize: 15,
    color: '#64748B',
    textAlign: 'center',
    marginTop: 12,
  },

  retryButton: {
    backgroundColor: '#2563EB',
    borderRadius: 10,
    paddingHorizontal: 24,
    paddingVertical: 12,
    marginTop: 20,
  },

  retryText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },

  refreshError: {
    color: '#B45309',
    fontSize: 13,
    paddingHorizontal: 20,
    marginBottom: 12,
  },
});
