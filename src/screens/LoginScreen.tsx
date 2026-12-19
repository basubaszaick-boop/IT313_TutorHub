import { useState } from 'react';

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
  onRegister: () => void;
};

export default function LoginScreen({
  onRegister,
}: Props) {
  const { signIn } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [showPassword, setShowPassword] =
    useState(false);

  const [isSubmitting, setIsSubmitting] =
    useState(false);

  const [emailError, setEmailError] =
    useState('');

  const [passwordError, setPasswordError] =
    useState('');

  const handleLogin = async () => {
    if (isSubmitting) {
      return;
    }

    setEmailError('');
    setPasswordError('');

    let isValid = true;

    const normalizedEmail =
      email.trim().toLowerCase();

    if (!normalizedEmail) {
      setEmailError('Email is required.');
      isValid = false;
    } else if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
        normalizedEmail
      )
    ) {
      setEmailError(
        'Please enter a valid email address.'
      );

      isValid = false;
    }

    if (!password) {
      setPasswordError(
        'Password is required.'
      );

      isValid = false;
    }

    if (!isValid) {
      return;
    }

    setIsSubmitting(true);

    try {
      await signIn(
        normalizedEmail,
        password
      );
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'Unable to sign in. Please try again.';

      Alert.alert(
        'Login Failed',
        message
      );
    } finally {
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
                size={48}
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

          {/* LOGIN FORM */}

          <View style={styles.formCard}>
            <Text style={styles.title}>
              Welcome Back
            </Text>

            <Text style={styles.subtitle}>
              Sign in to access your tutoring sessions.
            </Text>

            {/* EMAIL INPUT */}

            <Text style={styles.label}>
              Email Address
            </Text>

            <View
              style={[
                styles.inputContainer,
                emailError
                  ? styles.invalidInput
                  : null,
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
                  setEmailError('');
                }}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="email"
                editable={!isSubmitting}
              />
            </View>

            {emailError ? (
              <Text style={styles.errorText}>
                {emailError}
              </Text>
            ) : null}

            {/* PASSWORD INPUT */}

            <Text style={styles.label}>
              Password
            </Text>

            <View
              style={[
                styles.inputContainer,
                passwordError
                  ? styles.invalidInput
                  : null,
              ]}
            >
              <Ionicons
                name="lock-closed-outline"
                size={22}
                color="#64748B"
              />

              <TextInput
                style={styles.input}
                placeholder="Enter your password"
                placeholderTextColor="#94A3B8"
                value={password}
                onChangeText={(value) => {
                  setPassword(value);
                  setPasswordError('');
                }}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="current-password"
                editable={!isSubmitting}
                returnKeyType="done"
                onSubmitEditing={() => {
                  void handleLogin();
                }}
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

            {passwordError ? (
              <Text style={styles.errorText}>
                {passwordError}
              </Text>
            ) : null}

            {/* LOGIN BUTTON */}

            <Pressable
              accessibilityRole="button"
              disabled={isSubmitting}
              style={({ pressed }) => [
                styles.loginButton,
                isSubmitting &&
                  styles.disabledButton,
                pressed && styles.pressed,
              ]}
              onPress={() => {
                void handleLogin();
              }}
            >
              {isSubmitting ? (
                <ActivityIndicator
                  size="small"
                  color="#FFFFFF"
                />
              ) : (
                <Ionicons
                  name="log-in-outline"
                  size={22}
                  color="#FFFFFF"
                />
              )}

              <Text style={styles.loginButtonText}>
                {isSubmitting
                  ? 'Signing In...'
                  : 'Sign In'}
              </Text>
            </Pressable>

            {/* REGISTER LINK */}

            <View style={styles.registerRow}>
              <Text style={styles.registerText}>
                Don't have an account?
              </Text>

              <Pressable
                accessibilityRole="button"
                disabled={isSubmitting}
                onPress={onRegister}
              >
                <Text style={styles.registerLink}>
                  Sign Up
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
    paddingVertical: 32,
  },

  logoContainer: {
    alignItems: 'center',
    marginBottom: 32,
  },

  logo: {
    width: 88,
    height: 88,
    borderRadius: 24,
    backgroundColor: '#2563EB',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },

  appName: {
    fontSize: 34,
    fontWeight: '800',
    color: '#2563EB',
  },

  appDescription: {
    fontSize: 15,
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
    marginBottom: 12,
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
    color: '#DC2626',
    fontSize: 12,
    marginTop: 6,
  },

  loginButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#2563EB',
    borderRadius: 12,
    paddingVertical: 16,
    marginTop: 26,
    gap: 10,
  },

  loginButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },

  disabledButton: {
    opacity: 0.6,
  },

  pressed: {
    opacity: 0.8,
  },

  registerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 5,
    marginTop: 24,
  },

  registerText: {
    fontSize: 14,
    color: '#64748B',
  },

  registerLink: {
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