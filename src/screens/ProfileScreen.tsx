import {
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

export default function ProfileScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>
        Profile
      </Text>

      <View style={styles.card}>
        <View style={styles.avatar}>
          <Ionicons
            name="person"
            size={42}
            color="#2563EB"
          />
        </View>

        <Text style={styles.name}>
          Student
        </Text>

        <Text style={styles.description}>
          TutorHub Student Account
        </Text>
      </View>

      <View style={styles.infoCard}>
        <Text style={styles.label}>
          Application
        </Text>

        <Text style={styles.value}>
          TutorHub
        </Text>

        <Text style={styles.label}>
          Version
        </Text>

        <Text style={styles.value}>
          1.0.0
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
    marginBottom: 24,
  },

  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
  },

  avatar: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: '#DBEAFE',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },

  name: {
    fontSize: 22,
    fontWeight: '700',
    color: '#0F172A',
  },

  description: {
    fontSize: 14,
    color: '#64748B',
    marginTop: 6,
  },

  infoCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    marginTop: 16,
  },

  label: {
    fontSize: 13,
    color: '#64748B',
    marginBottom: 4,
  },

  value: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0F172A',
    marginBottom: 16,
  },
});