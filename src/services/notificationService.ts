import * as Notifications from 'expo-notifications';

import type { TutoringSession } from '../types/tutoring';

export const REMINDER_SECONDS = 10;

const dayNumbers: Record<string, number> = {
  Sun: 0,
  Mon: 1,
  Tue: 2,
  Wed: 3,
  Thu: 4,
  Fri: 5,
  Sat: 6,
};

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export async function requestNotificationPermission():
  Promise<boolean> {
  const existingPermission =
    await Notifications.getPermissionsAsync();

  if (existingPermission.granted) {
    return true;
  }

  const permission =
    await Notifications.requestPermissionsAsync();

  return permission.granted;
}

export function getNextSessionDate(
  session: TutoringSession,
  now: Date = new Date()
): Date {
  const targetDay = dayNumbers[session.day];

  const [hours, minutes] = session.start_time
    .split(':')
    .map(Number);

  if (
    targetDay === undefined ||
    !Number.isInteger(hours) ||
    !Number.isInteger(minutes) ||
    hours < 0 ||
    hours > 23 ||
    minutes < 0 ||
    minutes > 59
  ) {
    throw new Error('Invalid session schedule.');
  }

  const sessionDate = new Date(now);

  const daysUntil =
    (targetDay - now.getDay() + 7) % 7;

  sessionDate.setDate(
    now.getDate() + daysUntil
  );

  sessionDate.setHours(
    hours,
    minutes,
    0,
    0
  );

  if (sessionDate <= now) {
    sessionDate.setDate(
      sessionDate.getDate() + 7
    );
  }

  return sessionDate;
}

export async function scheduleSessionReminder(
  session: TutoringSession,
  bookingId: number
): Promise<string> {
  const granted =
    await requestNotificationPermission();

  if (!granted) {
    throw new Error(
      'Notification permission is required. Please allow notifications in your device settings.'
    );
  }

  return Notifications.scheduleNotificationAsync({
    content: {
      title: 'Upcoming Tutoring Session',

      body: `Reminder: Your ${session.subject} tutoring session is scheduled on ${session.day}, ${session.start_time} at ${session.room}.`,

      sound: 'default',

      data: {
        bookingId,
        sessionId: session.id,
      },
    },

    trigger: {
      type:
        Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,

      seconds: REMINDER_SECONDS,

      repeats: false,
    },
  });
}

export async function cancelSessionReminder(
  notificationId: string
): Promise<void> {
  await Notifications.cancelScheduledNotificationAsync(
    notificationId
  );
}

export async function scheduleTestNotification():
  Promise<string> {
  const granted =
    await requestNotificationPermission();

  if (!granted) {
    throw new Error(
      'Notification permission was denied. Please enable notifications in your device settings.'
    );
  }

  return Notifications.scheduleNotificationAsync({
    content: {
      title: 'TutorHub Test Reminder',
      body: 'Your session notification is working!',
      sound: 'default',
    },

    trigger: {
      type:
        Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,

      seconds: REMINDER_SECONDS,

      repeats: false,
    },
  });
}