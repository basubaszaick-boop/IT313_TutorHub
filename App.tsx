import { useState } from 'react';

import {
  ActivityIndicator,
  StyleSheet,
  Text,
  View,
  Pressable,
} from 'react-native';

import { StatusBar } from 'expo-status-bar';

import { NavigationContainer } from '@react-navigation/native';

import { SafeAreaProvider } from 'react-native-safe-area-context';

import {
  QueryClient,
  QueryClientProvider,
} from '@tanstack/react-query';

import RootNavigator from './src/navigation/RootNavigator';
import AuthNavigator from './src/navigation/AuthNavigator';

import {
  AuthProvider,
  useAuth,
} from './src/context/AuthContext';

function AuthenticatedApp() {
  const [queryClient] = useState(
    () => new QueryClient()
  );

  return (
    <QueryClientProvider client={queryClient}>
      <NavigationContainer>
        <RootNavigator />
      </NavigationContainer>
    </QueryClientProvider>
  );
}

type AppContentProps = {
  onRetry: () => void;
};

function AppContent({
  onRetry,
}: AppContentProps) {
  const {
    user,
    loading,
    error,
    isAuthenticated,
  } = useAuth();

  // AUTHENTICATION LOADING

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator
          size="large"
          color="#2563EB"
        />

        <Text style={styles.title}>
          TutorHub
        </Text>

        <Text style={styles.message}>
          Restoring your session...
        </Text>
      </View>
    );
  }

  // AUTHENTICATION ERROR

  if (error) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorTitle}>
          Connection Failed
        </Text>

        <Text style={styles.message}>
          {error}
        </Text>

        <Pressable
          style={styles.button}
          onPress={onRetry}
        >
          <Text style={styles.buttonText}>
            Try Again
          </Text>
        </Pressable>
      </View>
    );
  }

  // AUTHENTICATED STUDENT

  if (isAuthenticated && user) {
    return (
      <AuthenticatedApp key={user.id} />
    );
  }

  // LOGIN AND REGISTRATION

  return (
    <NavigationContainer>
      <AuthNavigator />
    </NavigationContainer>
  );
}

export default function App() {
  const [authKey, setAuthKey] = useState(0);

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />

      <AuthProvider key={authKey}>
        <AppContent
          onRetry={() =>
            setAuthKey(
              (previous) => previous + 1
            )
          }
        />
      </AuthProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },

  title: {
    fontSize: 30,
    fontWeight: '800',
    color: '#2563EB',
    marginTop: 20,
  },

  message: {
    fontSize: 16,
    color: '#64748B',
    textAlign: 'center',
    marginTop: 12,
    lineHeight: 24,
  },

  errorTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#DC2626',
    textAlign: 'center',
  },

  button: {
    backgroundColor: '#2563EB',
    paddingHorizontal: 28,
    paddingVertical: 14,
    borderRadius: 12,
    marginTop: 24,
  },

  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});