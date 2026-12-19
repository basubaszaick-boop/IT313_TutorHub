import {
  ActivityIndicator,
  Alert,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import type { SessionsStackParamList } from '../navigation/types';
import { useSession } from '../hooks/useSessions';
import { useBookSession } from '../hooks/useBookings';
import { bookingSchema } from '../utils/bookingSchema';
import type { BookingFormValues } from '../utils/bookingSchema';

type Props = NativeStackScreenProps<
  SessionsStackParamList,
  'BookingForm'
>;

export default function BookingFormScreen({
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

  const bookSession = useBookSession();

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<BookingFormValues>({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      student_id: '',
      topic: '',
    },
  });

  const isSaving =
    bookSession.isPending || isSubmitting;

  const onSubmit = async (data: BookingFormValues) => {
    if (bookSession.isPending) {
      return;
    }

    if (!session || session.seats <= 0) {
      Alert.alert(
        'Session Unavailable',
        'This session is currently unavailable.'
      );
      return;
    }

    Keyboard.dismiss();

    try {
      await bookSession.mutateAsync({
        session_id: sessionId,
        student_id: data.student_id,
        topic: data.topic,
      });

      Alert.alert(
        'Booking Successful',
        `You have successfully booked ${session.subject}.`,
        [
          {
            text: 'OK',
            onPress: () => navigation.goBack(),
          },
        ],
        { cancelable: false }
      );
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : typeof err === 'object' &&
              err !== null &&
              'message' in err
            ? String(err.message)
            : 'Unable to save your booking. Please try again.';

      Alert.alert('Booking Failed', message);
    }
  };

  if (isPending) {
    return (
      <View style={styles.empty}>
        <ActivityIndicator
          size="large"
          color="#2563EB"
        />

        <Text style={styles.statusText}>
          Loading booking information...
        </Text>
      </View>
    );
  }

  if (isError || !session) {
    return (
      <View style={styles.empty}>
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
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View
          style={[
            styles.sessionCard,
            { backgroundColor: session.color },
          ]}
        >
          <Text style={styles.sessionCategory}>
            {session.category}
          </Text>

          <Text style={styles.sessionTitle}>
            {session.subject}
          </Text>

          <Text style={styles.sessionTutor}>
            {session.tutor}
          </Text>

          <View style={styles.sessionRow}>
            <Ionicons
              name="time-outline"
              size={18}
              color="#FFFFFF"
            />

            <Text style={styles.sessionInfo}>
              {session.day} · {session.start_time} - {session.end_time}
            </Text>
          </View>

          <View style={styles.sessionRow}>
            <Ionicons
              name="location-outline"
              size={18}
              color="#FFFFFF"
            />

            <Text style={styles.sessionInfo}>
              {session.room}
            </Text>
          </View>

          <View style={styles.sessionRow}>
            <Ionicons
              name="people-outline"
              size={18}
              color="#FFFFFF"
            />

            <Text style={styles.sessionInfo}>
              {session.seats} seats available
            </Text>
          </View>
        </View>

        <View style={styles.formCard}>
          <Text style={styles.formTitle}>
            Booking Information
          </Text>

          <Text style={styles.formDescription}>
            Complete the information below to request
            your tutoring session.
          </Text>

          {isFull && (
            <View style={styles.warningBox}>
              <Ionicons
                name="alert-circle-outline"
                size={22}
                color="#DC2626"
              />

              <Text style={styles.warningText}>
                This session is already full.
              </Text>
            </View>
          )}

          <Text style={styles.label}>
            Student ID *
          </Text>

          <Controller
            control={control}
            name="student_id"
            render={({ field: { onChange, onBlur, value } }) => (
              <TextInput
                style={[
                  styles.input,
                  errors.student_id && styles.inputError,
                ]}
                placeholder="Enter your 10-digit student ID"
                placeholderTextColor="#94A3B8"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="number-pad"
                maxLength={10}
                editable={!isFull && !isSaving}
              />
            )}
          />

          {errors.student_id && (
            <Text style={styles.errorText}>
              {errors.student_id.message}
            </Text>
          )}

          <Text style={styles.label}>
            Topic *
          </Text>

          <Controller
            control={control}
            name="topic"
            render={({ field: { onChange, onBlur, value } }) => (
              <>
                <TextInput
                  style={[
                    styles.input,
                    styles.textArea,
                    errors.topic && styles.inputError,
                  ]}
                  placeholder="What topic do you need help with?"
                  placeholderTextColor="#94A3B8"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  multiline
                  textAlignVertical="top"
                  maxLength={300}
                  editable={!isFull && !isSaving}
                />

                <Text style={styles.characterCount}>
                  {value.length}/300
                </Text>
              </>
            )}
          />

          {errors.topic && (
            <Text style={styles.errorText}>
              {errors.topic.message}
            </Text>
          )}

          <Pressable
            disabled={isFull || isSaving}
            style={({ pressed }) => [
              styles.button,
              (isFull || isSaving) &&
                styles.disabledButton,
              pressed && styles.pressed,
            ]}
            onPress={() => handleSubmit(onSubmit)()}
          >
            {isSaving ? (
              <ActivityIndicator
                size="small"
                color="#FFFFFF"
              />
            ) : (
              <Ionicons
                name="checkmark-circle-outline"
                size={22}
                color="#FFFFFF"
              />
            )}

            <Text style={styles.buttonText}>
              {isSaving
                ? 'Saving Booking...'
                : isFull
                  ? 'Session Full'
                  : 'Confirm Booking'}
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F1F5F9',
  },

  content: {
    padding: 16,
    paddingBottom: 32,
  },

  sessionCard: {
    borderRadius: 16,
    padding: 22,
    marginBottom: 16,
  },

  sessionCategory: {
    fontSize: 13,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 8,
  },

  sessionTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: '#FFFFFF',
  },

  sessionTutor: {
    fontSize: 15,
    color: '#FFFFFF',
    marginTop: 6,
    marginBottom: 14,
  },

  sessionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 8,
  },

  sessionInfo: {
    color: '#FFFFFF',
    fontSize: 13,
    flexShrink: 1,
  },

  formCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
  },

  formTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#0F172A',
  },

  formDescription: {
    fontSize: 14,
    color: '#64748B',
    marginTop: 8,
    marginBottom: 8,
    lineHeight: 21,
  },

  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#334155',
    marginTop: 18,
    marginBottom: 8,
  },

  input: {
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: '#0F172A',
    backgroundColor: '#F8FAFC',
  },

  textArea: {
    minHeight: 120,
  },

  inputError: {
    borderColor: '#DC2626',
  },

  errorText: {
    fontSize: 12,
    color: '#DC2626',
    marginTop: 6,
  },

  characterCount: {
    fontSize: 12,
    color: '#64748B',
    textAlign: 'right',
    marginTop: 6,
  },

  button: {
    backgroundColor: '#2563EB',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    marginTop: 24,
  },

  disabledButton: {
    backgroundColor: '#94A3B8',
  },

  pressed: {
    opacity: 0.8,
  },

  buttonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },

  empty: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },

  statusText: {
    fontSize: 15,
    color: '#64748B',
    textAlign: 'center',
    marginTop: 12,
  },

  errorTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#0F172A',
    marginTop: 16,
    textAlign: 'center',
  },

  retryButton: {
    backgroundColor: '#2563EB',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
    marginTop: 20,
  },

  warningBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FEF2F2',
    padding: 12,
    borderRadius: 10,
    marginTop: 12,
  },

  warningText: {
    flex: 1,
    color: '#DC2626',
    fontSize: 14,
    fontWeight: '500',
  },
});