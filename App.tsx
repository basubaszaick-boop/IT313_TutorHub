import { useEffect, useState } from 'react';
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
import { ensureAuthenticated } from './src/lib/auth';
import { supabase } from './src/lib/supabase';

const queryClient = new QueryClient();

export default function App() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function initializeApp() {
    setLoading(true);
    setError(null);

    try {
      const user = await ensureAuthenticated();

      console.log('Anonymous authentication successful');
      console.log('User ID:', user.id);

      const { data, error: databaseError } = await supabase
        .from('sessions')
        .select('id, subject')
        .order('id');

      if (databaseError) {
        throw databaseError;
      }

      console.log('Supabase connection successful');
      console.log('Sessions retrieved:', data.length);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : typeof err === 'object' &&
              err !== null &&
              'message' in err
            ? String(err.message)
            : 'Unable to connect to Supabase.';

      console.error('Initialization error:', message);
      setError(message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void initializeApp();
  }, []);

  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <StatusBar style="dark" />

        {loading ? (
          <View style={styles.container}>
            <ActivityIndicator
              size="large"
              color="#2563EB"
            />

            <Text style={styles.message}>
              Connecting to TutorHub...
            </Text>
          </View>
        ) : error ? (
          <View style={styles.container}>
            <Text style={styles.errorTitle}>
              Connection Failed
            </Text>

            <Text style={styles.message}>
              {error}
            </Text>

            <Pressable
              style={styles.button}
              onPress={() => {
                void initializeApp();
              }}
            >
              <Text style={styles.buttonText}>
                Try Again
              </Text>
            </Pressable>
          </View>
        ) : (
          <NavigationContainer>
            <RootNavigator />
          </NavigationContainer>
        )}
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },

  message: {
    fontSize: 16,
    color: '#64748B',
    textAlign: 'center',
    marginTop: 16,
  },

  errorTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#DC2626',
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