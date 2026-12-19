import {
  Alert,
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
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { SessionsStackParamList } from '../navigation/types';
import { sessions } from '../data/sessions';
import {
  bookingSchema,
  BookingFormValues,
} from '../utils/bookingSchema';

type Props = NativeStackScreenProps<
  SessionsStackParamList,
  'BookingForm'
>;

export default function BookingFormScreen({
  route,
  navigation,
}: Props) {
  const { sessionId } = route.params;

  const session = sessions.find(
    (item) => item.id === sessionId
  );

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<BookingFormValues>({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      student_id: '',
      topic: '',
    },
  });

  const onSubmit = (data: BookingFormValues) => {
    Alert.alert(
      'Validation Successful',
      `Student ID: ${data.student_id}\n\nTopic: ${data.topic}\n\nDatabase storage will be connected later.`,
      [
        {
          text: 'OK',
          onPress: () => navigation.goBack(),
        },
      ]
    );
  };

  if (!session) {
    return (
      <View style={styles.empty}>
        <Text>Session not found.</Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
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
        </View>

        <View style={styles.formCard}>
          <Text style={styles.formTitle}>
            Booking Information
          </Text>

          <Text style={styles.formDescription}>
            Complete the information below to request
            your tutoring session.
          </Text>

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
                placeholder="Enter your student ID"
                placeholderTextColor="#94A3B8"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                autoCapitalize="none"
                autoCorrect={false}
                maxLength={30}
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
            style={({ pressed }) => [
              styles.button,
              pressed && styles.pressed,
            ]}
            onPress={() => handleSubmit(onSubmit)()}
          >
            <Ionicons
              name="checkmark-circle-outline"
              size={22}
              color="#FFFFFF"
            />

            <Text style={styles.buttonText}>
              Confirm Booking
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
    alignItems: 'center',
    justifyContent: 'center',
  },
});
