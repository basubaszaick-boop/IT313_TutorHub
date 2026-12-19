import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';

import type { TutoringSession } from '../types/tutoring';

export const REMINDER_MINUTES = 30;

const CHANNEL_ID = 'session-reminders';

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
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(
      CHANNEL_ID,
      {
        name: 'Session Reminders',
        importance:
          Notifications.AndroidImportance.HIGH,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#2563EB',
        sound: 'default',
      }
    );
  }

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

  const now = new Date();

  const sessionDate =
    getNextSessionDate(session, now);

  const reminderDate = new Date(
    sessionDate.getTime() -
      REMINDER_MINUTES * 60 * 1000
  );

  if (reminderDate <= now) {
    throw new Error(
      'This session starts in less than 30 minutes. It is too late to schedule a reminder.'
    );
  }

  const notificationId =
    await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Upcoming Tutoring Session',
        body: `Your ${session.subject} session starts in ${REMINDER_MINUTES} minutes at ${session.room}.`,
        sound: 'default',
        data: {
          bookingId,
          sessionId: session.id,
        },
      },

      trigger: {
        type:
          Notifications.SchedulableTriggerInputTypes.DATE,
        date: reminderDate,
        channelId: CHANNEL_ID,
      },
    });

  return notificationId;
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
      'Notification permission was denied.'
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
      seconds: 5,
      repeats: false,
      channelId: CHANNEL_ID,
    },
  });
}
