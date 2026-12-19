import AsyncStorage from '@react-native-async-storage/async-storage';

export type ReminderRecord = {
  bookingId: number;
  notificationId: string;
  scheduledFor: string;
};

function getReminderKey(
  userId: string,
  bookingId: number
): string {
  return `@tutorhub/reminders/${userId}/${bookingId}`;
}

export async function saveReminder(
  userId: string,
  reminder: ReminderRecord
): Promise<void> {
  await AsyncStorage.setItem(
    getReminderKey(userId, reminder.bookingId),
    JSON.stringify(reminder)
  );
}

export async function getReminder(
  userId: string,
  bookingId: number
): Promise<ReminderRecord | null> {
  const stored = await AsyncStorage.getItem(
    getReminderKey(userId, bookingId)
  );

  if (!stored) {
    return null;
  }

  try {
    const reminder = JSON.parse(stored);

    if (
      reminder.bookingId !== bookingId ||
      typeof reminder.notificationId !== 'string' ||
      typeof reminder.scheduledFor !== 'string' ||
      !Number.isFinite(
        Date.parse(reminder.scheduledFor)
      )
    ) {
      return null;
    }

    return reminder as ReminderRecord;
  } catch {
    return null;
  }
}

export async function removeReminder(
  userId: string,
  bookingId: number
): Promise<void> {
  await AsyncStorage.removeItem(
    getReminderKey(userId, bookingId)
  );
}

export async function getAllReminders(
  userId: string
): Promise<Record<number, ReminderRecord>> {
  const prefix =
    `@tutorhub/reminders/${userId}/`;

  const keys = await AsyncStorage.getAllKeys();

  const reminderKeys = keys.filter(
    (key) => key.startsWith(prefix)
  );

  const reminders: Record<
    number,
    ReminderRecord
  > = {};

  for (const key of reminderKeys) {
    const bookingId = Number(
      key.slice(prefix.length)
    );

    if (!Number.isSafeInteger(bookingId)) {
      continue;
    }

    const reminder = await getReminder(
      userId,
      bookingId
    );

    if (reminder) {
      reminders[bookingId] = reminder;
    }
  }

  return reminders;
}