import { useCallback, useRef, useState } from 'react';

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
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';

import * as Notifications from 'expo-notifications';

import { ensureAuthenticated } from '../lib/auth';

import {
  useBookings,
  useCancelBooking,
  useCheckInBooking,
} from '../hooks/useBookings';

import {
  scheduleSessionReminder,
  cancelSessionReminder,
  REMINDER_SECONDS,
} from '../services/notificationService';

import {
  getAllReminders,
  saveReminder,
  removeReminder,
  type ReminderRecord,
} from '../services/reminderStorage';

import { verifyCheckInLocation } from '../services/locationService';

import { CHECK_IN_RADIUS_METERS } from '../utils/distance';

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
  const checkInMutation = useCheckInBooking();

  const [checkingInId, setCheckingInId] =
    useState<number | null>(null);

  const [remindingId, setRemindingId] =
    useState<number | null>(null);

  const [cancellingId, setCancellingId] =
    useState<number | null>(null);

  const [reminders, setReminders] = useState<
    Record<number, ReminderRecord>
  >({});

  const [remindersReady, setRemindersReady] =
    useState(false);

  const actionLock = useRef(false);

  const isBusy =
    checkingInId !== null ||
    remindingId !== null ||
    cancellingId !== null ||
    cancelMutation.isPending ||
    checkInMutation.isPending;

  const loadReminders = useCallback(async () => {
    const user = await ensureAuthenticated();

    const saved = await getAllReminders(user.id);

    const scheduled =
      await Notifications.getAllScheduledNotificationsAsync();

    const active: Record<number, ReminderRecord> =
      {};

    for (const record of Object.values(saved)) {
      const exists = scheduled.some(
        (notification) =>
          notification.identifier ===
          record.notificationId
      );

      if (exists) {
        active[record.bookingId] = record;
      } else {
        await removeReminder(
          user.id,
          record.bookingId
        );
      }
    }

    return active;
  }, []);

  useFocusEffect(
    useCallback(() => {
      let active = true;

      setRemindersReady(false);

      loadReminders()
        .then((records) => {
          if (active) {
            setReminders(records);
            setRemindersReady(true);
          }
        })
        .catch(() => {
          if (active) {
            Alert.alert(
              'Reminder Error',
              'Unable to load reminders. Reopen My Bookings to retry.'
            );
          }
        });

      return () => {
        active = false;
      };
    }, [loadReminders])
  );

  const clearBookingReminder = async (
    booking: BookingWithSession
  ) => {
    const scheduled =
      await Notifications.getAllScheduledNotificationsAsync();

    const saved = await getAllReminders(
      booking.user_id
    );

    const notificationIds = new Set(
      scheduled
        .filter(
          (notification) =>
            notification.content.data?.bookingId ===
            booking.id
        )
        .map(
          (notification) =>
            notification.identifier
        )
    );

    if (saved[booking.id]) {
      notificationIds.add(
        saved[booking.id].notificationId
      );
    }

    for (const notificationId of notificationIds) {
      await cancelSessionReminder(
        notificationId
      );
    }

    await removeReminder(
      booking.user_id,
      booking.id
    );

    setReminders((previous) => {
      const next = { ...previous };

      delete next[booking.id];

      return next;
    });
  };

  // REMINDER HANDLER

  const handleReminder = async (
    booking: BookingWithSession
  ) => {
    if (
      actionLock.current ||
      isBusy ||
      !remindersReady ||
      booking.checked_in
    ) {
      return;
    }

    actionLock.current = true;
    setRemindingId(booking.id);

    try {
      const scheduled =
        await Notifications.getAllScheduledNotificationsAsync();

      const existingReminder =
        scheduled.some(
          (notification) =>
            notification.content.data?.bookingId ===
            booking.id
        );

      if (
        reminders[booking.id] ||
        existingReminder
      ) {
        await clearBookingReminder(booking);

        Alert.alert(
          'Reminder Cancelled',
          'Your session reminder has been cancelled.'
        );
      } else {
        const notificationId =
          await scheduleSessionReminder(
            booking.session,
            booking.id
          );

        const reminderDate = new Date(
          Date.now() + REMINDER_SECONDS * 1000
        );

        const record: ReminderRecord = {
          bookingId: booking.id,
          notificationId,
          scheduledFor:
            reminderDate.toISOString(),
        };

        try {
          await saveReminder(
            booking.user_id,
            record
          );
        } catch (error) {
          await cancelSessionReminder(
            notificationId
          );

          throw error;
        }

        setReminders((previous) => ({
          ...previous,
          [booking.id]: record,
        }));

        Alert.alert(
          'Reminder Set',
          `You will receive a notification in ${REMINDER_SECONDS} seconds.`
        );
      }
    } catch (error) {
      Alert.alert(
        'Reminder Error',
        error instanceof Error
          ? error.message
          : 'Unable to update reminder. Please try again.'
      );
    } finally {
      setRemindingId(null);
      actionLock.current = false;
    }
  };

  // CHECK-IN HANDLER

  const handleCheckIn = async (
    booking: BookingWithSession
  ) => {
    if (
      booking.checked_in ||
      isBusy ||
      actionLock.current
    ) {
      return;
    }

    actionLock.current = true;
    setCheckingInId(booking.id);

    try {
      const result = await verifyCheckInLocation(
        booking.session.lat,
        booking.session.lng
      );

      const distance = Math.round(
        result.distance
      );

      if (!result.isWithinRadius) {
        Alert.alert(
          'Check-In Denied',
          `You are approximately ${distance} meters away from ${booking.session.room}.\n\nYou must be within ${CHECK_IN_RADIUS_METERS} meters of the tutoring room to check in.`
        );

        return;
      }

      if (
        result.accuracy === null ||
        !Number.isFinite(result.accuracy) ||
        result.accuracy > 50
      ) {
        Alert.alert(
          'Low GPS Accuracy',
          'Your location could not be determined accurately. Please move to an open area and try again.'
        );

        return;
      }

      await checkInMutation.mutateAsync(
        booking.id
      );

      const cleanupFailed =
        await clearBookingReminder(booking).then(
          () => false,
          () => true
        );

      Alert.alert(
        'Check-In Successful',
        `You have successfully checked in for ${booking.session.subject}.\n\nDistance from room: ${distance} meters.${
          cleanupFailed
            ? '\n\nReminder cleanup failed. A notification may still arrive.'
            : ''
        }`
      );
    } catch (error) {
      Alert.alert(
        'Check-In Failed',
        error instanceof Error
          ? error.message
          : 'Unable to check in. Please try again.'
      );
    } finally {
      setCheckingInId(null);
      actionLock.current = false;
    }
  };

  // CANCEL BOOKING HANDLER

  const handleCancelBooking = (
    booking: BookingWithSession
  ) => {
    if (
      isBusy ||
      actionLock.current ||
      booking.checked_in
    ) {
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

          onPress: async () => {
            if (actionLock.current) {
              return;
            }

            actionLock.current = true;
            setCancellingId(booking.id);

            try {
              await cancelMutation.mutateAsync(
                booking.id
              );

              const cleanupFailed =
                await clearBookingReminder(
                  booking
                ).then(
                  () => false,
                  () => true
                );

              Alert.alert(
                'Booking Cancelled',
                'Your booking has been cancelled successfully. The reserved seat has been restored.' +
                  (cleanupFailed
                    ? '\n\nReminder cleanup failed. A notification may still arrive.'
                    : '')
              );
            } catch (error) {
              Alert.alert(
                'Cancellation Failed',
                error instanceof Error
                  ? error.message
                  : 'Unable to cancel your booking. Please try again.'
              );
            } finally {
              setCancellingId(null);
              actionLock.current = false;
            }
          },
        },
      ]
    );
  };

  // RENDER BOOKING CARD

  const renderBooking = ({
    item,
  }: {
    item: BookingWithSession;
  }) => {
    const isCancelling =
      cancellingId === item.id;

    const isCheckingIn =
      checkingInId === item.id;

    const isUpdatingReminder =
      remindingId === item.id;

    const hasReminder =
      Boolean(reminders[item.id]);

    return (
      <View style={styles.bookingCard}>

        <View style={styles.cardHeader}>
          <View
            style={[
              styles.subjectIcon,
              {
                backgroundColor:
                  item.session.color,
              },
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

        {/* SCHEDULE */}

        <View style={styles.infoRow}>
          <Ionicons
            name="calendar-outline"
            size={20}
            color="#2563EB"
          />

          <Text style={styles.infoText}>
            {item.session.day} ·{' '}
            {item.session.start_time}
            {' - '}
            {item.session.end_time}
          </Text>
        </View>

        {/* LOCATION */}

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

        {/* STUDENT ID */}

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

        {/* REQUESTED TOPIC */}

        <View style={styles.topicContainer}>
          <Text style={styles.topicLabel}>
            Requested Topic
          </Text>

          <Text style={styles.topicText}>
            {item.topic}
          </Text>
        </View>

        {/* BOOKING STATUS */}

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
          <>
            {/* GPS CHECK-IN BUTTON */}

            <Pressable
              disabled={isBusy}
              style={({ pressed }) => [
                styles.checkInButton,
                isBusy &&
                  styles.disabledButton,
                pressed && styles.pressed,
              ]}
              onPress={() => {
                void handleCheckIn(item);
              }}
            >
              {isCheckingIn ? (
                <ActivityIndicator
                  size="small"
                  color="#FFFFFF"
                />
              ) : (
                <Ionicons
                  name="location-outline"
                  size={20}
                  color="#FFFFFF"
                />
              )}

              <Text
                style={styles.checkInButtonText}
              >
                {isCheckingIn
                  ? 'Verifying Location...'
                  : 'Check In'}
              </Text>
            </Pressable>

            <Text style={styles.locationHint}>
              You must be within 200 meters of
              the tutoring room to check in.
            </Text>

            {/* REMINDER BUTTON */}

            <Pressable
              disabled={
                isBusy || !remindersReady
              }
              style={({ pressed }) => [
                styles.reminderButton,
                hasReminder &&
                  styles.reminderActive,
                (isBusy || !remindersReady) &&
                  styles.disabledButton,
                pressed && styles.pressed,
              ]}
              onPress={() => {
                void handleReminder(item);
              }}
            >
              {isUpdatingReminder ? (
                <ActivityIndicator
                  size="small"
                  color={
                    hasReminder
                      ? '#15803D'
                      : '#2563EB'
                  }
                />
              ) : (
                <Ionicons
                  name={
                    hasReminder
                      ? 'notifications'
                      : 'notifications-outline'
                  }
                  size={20}
                  color={
                    hasReminder
                      ? '#15803D'
                      : '#2563EB'
                  }
                />
              )}

              <Text
                style={[
                  styles.reminderButtonText,
                  hasReminder &&
                    styles.reminderActiveText,
                ]}
              >
                {isUpdatingReminder
                  ? 'Updating Reminder...'
                  : !remindersReady
                    ? 'Loading Reminders...'
                    : hasReminder
                      ? 'Reminder Set'
                      : 'Remind Me'}
              </Text>
            </Pressable>

            {hasReminder && (
              <Text style={styles.reminderHint}>
                Reminder scheduled after {REMINDER_SECONDS}{' '}
                seconds.
                Tap again to cancel.
              </Text>
            )}

            {/* CANCEL BOOKING BUTTON */}

            <Pressable
              disabled={isBusy}
              style={({ pressed }) => [
                styles.cancelButton,
                isBusy &&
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

              <Text
                style={styles.cancelButtonText}
              >
                {isCancelling
                  ? 'Cancelling...'
                  : 'Cancel Booking'}
              </Text>
            </Pressable>
          </>
        )}

        {/* COMPLETED NOTICE */}

        {item.checked_in && (
          <View style={styles.completedNotice}>
            <Ionicons
              name="checkmark-circle"
              size={22}
              color="#15803D"
            />

            <View style={styles.completedContent}>
              <Text style={styles.completedTitle}>
                Attendance Confirmed
              </Text>

              <Text
                style={styles.completedNoticeText}
              >
                You have successfully checked in.
                Checked-in bookings cannot be
                cancelled.
              </Text>
            </View>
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

      {/* LOADING STATE */}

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
            extraData={{
              reminders,
              remindersReady,
              remindingId,
              checkingInId,
              cancellingId,
              isBusy,
            }}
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

  checkInButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#2563EB',
    borderRadius: 10,
    paddingVertical: 13,
    marginTop: 18,
  },

  checkInButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },

  locationHint: {
    fontSize: 12,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 18,
    marginTop: 8,
  },

  reminderButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: '#93C5FD',
    backgroundColor: '#EFF6FF',
    borderRadius: 10,
    paddingVertical: 12,
    marginTop: 12,
  },

  reminderButtonText: {
    color: '#2563EB',
    fontSize: 14,
    fontWeight: '600',
  },

  reminderActive: {
    backgroundColor: '#F0FDF4',
    borderColor: '#86EFAC',
  },

  reminderActiveText: {
    color: '#15803D',
  },

  reminderHint: {
    fontSize: 12,
    color: '#15803D',
    textAlign: 'center',
    lineHeight: 18,
    marginTop: 8,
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
    marginTop: 12,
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
    gap: 10,
    backgroundColor: '#F0FDF4',
    borderWidth: 1,
    borderColor: '#BBF7D0',
    padding: 12,
    borderRadius: 10,
    marginTop: 16,
  },

  completedContent: {
    flex: 1,
  },

  completedTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#15803D',
    marginBottom: 4,
  },

  completedNoticeText: {
    fontSize: 12,
    lineHeight: 18,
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
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 10,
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