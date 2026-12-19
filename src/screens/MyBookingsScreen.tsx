import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

export default function MyBookingsScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>My Bookings</Text>

      <View style={styles.empty}>
        <Ionicons
          name="calendar-outline"
          size={72}
          color="#94A3B8"
        />

        <Text style={styles.emptyTitle}>
          No bookings yet
        </Text>

        <Text style={styles.description}>
          Your booked tutoring sessions will appear here.
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F1F5F9',
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#2563EB',
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#334155',
    marginTop: 16,
  },
  description: {
    fontSize: 14,
    color: '#64748B',
    textAlign: 'center',
    marginTop: 8,
  },
});
