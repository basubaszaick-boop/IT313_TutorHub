import { useRef, useState } from 'react';

import {
  ActivityIndicator,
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

import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { useAuth } from '../context/AuthContext';

type Props = {
  onLogin: () => void;
};

type FormErrors = {
  fullName?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
};

export default function RegisterScreen({
  onLogin,
}: Props) {
  const { signUp } = useAuth();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] =
    useState('');

  const [showPassword, setShowPassword] =
    useState(false);

  const [showConfirmPassword, setShowConfirmPassword] =
    useState(false);

  const [isSubmitting, setIsSubmitting] =
    useState(false);

  const [errors, setErrors] =
    useState<FormErrors>({});

  const submitLock = useRef(false);

  const clearError = (field: keyof FormErrors) => {
    setErrors((previous) => ({
      ...previous,
      [field]: undefined,
    }));
  };

  const handleRegister = async () => {
    if (submitLock.current) {
      return;
    }

    const normalizedName = fullName.trim();

    const normalizedEmail =
      email.trim().toLowerCase();

    const newErrors: FormErrors = {};

    // FULL NAME VALIDATION

    if (!normalizedName) {
      newErrors.fullName =
        'Full name is required.';
    } else if (normalizedName.length < 3) {
      newErrors.fullName =
        'Full name must contain at least 3 characters.';
    }

    // EMAIL VALIDATION

    if (!normalizedEmail) {
      newErrors.email =
        'Email address is required.';
    } else if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
        normalizedEmail
      )
    ) {
      newErrors.email =
        'Please enter a valid email address.';
    }

    // PASSWORD VALIDATION

    if (!password) {
      newErrors.password =
        'Password is required.';
    } else if (password.length < 8) {
      newErrors.password =
        'Password must contain at least 8 characters.';
    }

    // CONFIRM PASSWORD VALIDATION

    if (!confirmPassword) {
      newErrors.confirmPassword =
        'Please confirm your password.';
    } else if (password !== confirmPassword) {
      newErrors.confirmPassword =
        'Passwords do not match.';
    }

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      return;
    }

    submitLock.current = true;
    setIsSubmitting(true);

    try {
      const hasSession = await signUp(
        normalizedEmail,
        password,
        normalizedName
      );

      if (!hasSession) {
        Alert.alert(
          'Check Your Email',
          'Please check your email to confirm your registration before signing in.',
          [
            {
              text: 'Go to Login',
              onPress: onLogin,
            },
          ]
        );
      }

      // If a session exists, the authentication
      // navigator will automatically open TutorHub.
    } catch (error) {
      Alert.alert(
        'Registration Failed',
        error instanceof Error
          ? error.message
          : 'Unable to create your account. Please try again.'
      );
    } finally {
      submitLock.current = false;
      setIsSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.keyboardContainer}
        behavior={
          Platform.OS === 'ios'
            ? 'padding'
            : undefined
        }
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* APPLICATION LOGO */}

          <View style={styles.logoContainer}>
            <View style={styles.logo}>
              <Ionicons
                name="school-outline"
                size={42}
                color="#FFFFFF"
              />
            </View>

            <Text style={styles.appName}>
              TutorHub
            </Text>

            <Text style={styles.appDescription}>
              Campus Peer Tutoring
            </Text>
          </View>

          {/* REGISTRATION FORM */}

          <View style={styles.formCard}>
            <Text style={styles.title}>
              Create Account
            </Text>

            <Text style={styles.subtitle}>
              Join TutorHub and start booking
              tutoring sessions.
            </Text>

            {/* FULL NAME */}

            <Text style={styles.label}>
              Full Name
            </Text>

            <View
              style={[
                styles.inputContainer,
                errors.fullName &&
                  styles.invalidInput,
              ]}
            >
              <Ionicons
                name="person-outline"
                size={22}
                color="#64748B"
              />

              <TextInput
                style={styles.input}
                placeholder="Enter your full name"
                placeholderTextColor="#94A3B8"
                value={fullName}
                onChangeText={(value) => {
                  setFullName(value);
                  clearError('fullName');
                }}
                autoCapitalize="words"
                autoComplete="name"
                editable={!isSubmitting}
              />
            </View>

            {errors.fullName && (
              <Text style={styles.errorText}>
                {errors.fullName}
              </Text>
            )}

            {/* EMAIL ADDRESS */}

            <Text style={styles.label}>
              Email Address
            </Text>

            <View
              style={[
                styles.inputContainer,
                errors.email &&
                  styles.invalidInput,
              ]}
            >
              <Ionicons
                name="mail-outline"
                size={22}
                color="#64748B"
              />

              <TextInput
                style={styles.input}
                placeholder="Enter your email"
                placeholderTextColor="#94A3B8"
                value={email}
                onChangeText={(value) => {
                  setEmail(value);
                  clearError('email');
                }}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="email"
                editable={!isSubmitting}
              />
            </View>

            {errors.email && (
              <Text style={styles.errorText}>
                {errors.email}
              </Text>
            )}

            {/* PASSWORD */}

            <Text style={styles.label}>
              Password
            </Text>

            <View
              style={[
                styles.inputContainer,
                errors.password &&
                  styles.invalidInput,
              ]}
            >
              <Ionicons
                name="lock-closed-outline"
                size={22}
                color="#64748B"
              />

              <TextInput
                style={styles.input}
                placeholder="Create a password"
                placeholderTextColor="#94A3B8"
                value={password}
                onChangeText={(value) => {
                  setPassword(value);
                  clearError('password');
                  clearError('confirmPassword');
                }}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="new-password"
                editable={!isSubmitting}
              />

              <Pressable
                accessibilityRole="button"
                accessibilityLabel={
                  showPassword
                    ? 'Hide password'
                    : 'Show password'
                }
                onPress={() =>
                  setShowPassword(
                    (previous) => !previous
                  )
                }
                hitSlop={10}
              >
                <Ionicons
                  name={
                    showPassword
                      ? 'eye-off-outline'
                      : 'eye-outline'
                  }
                  size={22}
                  color="#64748B"
                />
              </Pressable>
            </View>

            {errors.password ? (
              <Text style={styles.errorText}>
                {errors.password}
              </Text>
            ) : (
              <Text style={styles.passwordHint}>
                Use at least 8 characters.
              </Text>
            )}

            {/* CONFIRM PASSWORD */}

            <Text style={styles.label}>
              Confirm Password
            </Text>

            <View
              style={[
                styles.inputContainer,
                errors.confirmPassword &&
                  styles.invalidInput,
              ]}
            >
              <Ionicons
                name="shield-checkmark-outline"
                size={22}
                color="#64748B"
              />

              <TextInput
                style={styles.input}
                placeholder="Confirm your password"
                placeholderTextColor="#94A3B8"
                value={confirmPassword}
                onChangeText={(value) => {
                  setConfirmPassword(value);
                  clearError('confirmPassword');
                }}
                secureTextEntry={
                  !showConfirmPassword
                }
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="new-password"
                editable={!isSubmitting}
                returnKeyType="done"
                onSubmitEditing={() => {
                  void handleRegister();
                }}
              />

              <Pressable
                accessibilityRole="button"
                accessibilityLabel={
                  showConfirmPassword
                    ? 'Hide confirmation password'
                    : 'Show confirmation password'
                }
                onPress={() =>
                  setShowConfirmPassword(
                    (previous) => !previous
                  )
                }
                hitSlop={10}
              >
                <Ionicons
                  name={
                    showConfirmPassword
                      ? 'eye-off-outline'
                      : 'eye-outline'
                  }
                  size={22}
                  color="#64748B"
                />
              </Pressable>
            </View>

            {errors.confirmPassword && (
              <Text style={styles.errorText}>
                {errors.confirmPassword}
              </Text>
            )}

            {/* CREATE ACCOUNT BUTTON */}

            <Pressable
              accessibilityRole="button"
              disabled={isSubmitting}
              style={({ pressed }) => [
                styles.registerButton,
                isSubmitting &&
                  styles.disabledButton,
                pressed && styles.pressed,
              ]}
              onPress={() => {
                void handleRegister();
              }}
            >
              {isSubmitting ? (
                <ActivityIndicator
                  size="small"
                  color="#FFFFFF"
                />
              ) : (
                <Ionicons
                  name="person-add-outline"
                  size={22}
                  color="#FFFFFF"
                />
              )}

              <Text style={styles.registerButtonText}>
                {isSubmitting
                  ? 'Creating Account...'
                  : 'Create Account'}
              </Text>
            </Pressable>

            {/* LOGIN LINK */}

            <View style={styles.loginRow}>
              <Text style={styles.loginText}>
                Already have an account?
              </Text>

              <Pressable
                accessibilityRole="button"
                disabled={isSubmitting}
                onPress={onLogin}
              >
                <Text style={styles.loginLink}>
                  Sign In
                </Text>
              </Pressable>
            </View>
          </View>

          {/* FOOTER */}

          <View style={styles.footer}>
            <Ionicons
              name="shield-checkmark-outline"
              size={18}
              color="#64748B"
            />

            <Text style={styles.footerText}>
              Secured by Supabase Authentication
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },

  keyboardContainer: {
    flex: 1,
  },

  content: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 28,
  },

  logoContainer: {
    alignItems: 'center',
    marginBottom: 24,
  },

  logo: {
    width: 76,
    height: 76,
    borderRadius: 22,
    backgroundColor: '#2563EB',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },

  appName: {
    fontSize: 32,
    fontWeight: '800',
    color: '#2563EB',
  },

  appDescription: {
    fontSize: 14,
    color: '#64748B',
    marginTop: 6,
  },

  formCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 24,
  },

  title: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#0F172A',
  },

  subtitle: {
    fontSize: 14,
    color: '#64748B',
    lineHeight: 21,
    marginTop: 8,
    marginBottom: 8,
  },

  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#334155',
    marginTop: 18,
    marginBottom: 8,
  },

  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 12,
    paddingHorizontal: 14,
    minHeight: 54,
    gap: 10,
  },

  input: {
    flex: 1,
    fontSize: 15,
    color: '#0F172A',
    paddingVertical: 14,
  },

  invalidInput: {
    borderColor: '#DC2626',
  },

  errorText: {
    fontSize: 12,
    color: '#DC2626',
    marginTop: 6,
    lineHeight: 18,
  },

  passwordHint: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 6,
  },

  registerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: '#2563EB',
    borderRadius: 12,
    paddingVertical: 16,
    marginTop: 26,
  },

  registerButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },

  disabledButton: {
    opacity: 0.6,
  },

  pressed: {
    opacity: 0.8,
  },

  loginRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: 5,
    marginTop: 24,
  },

  loginText: {
    fontSize: 14,
    color: '#64748B',
  },

  loginLink: {
    fontSize: 14,
    fontWeight: '700',
    color: '#2563EB',
  },

  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
    marginTop: 24,
  },

  footerText: {
    fontSize: 12,
    color: '#64748B',
  },
});