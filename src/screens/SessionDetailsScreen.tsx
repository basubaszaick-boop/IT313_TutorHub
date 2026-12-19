import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

import { SessionsStackParamList } from '../navigation/types';
import { sessions } from '../data/sessions';

type Props = NativeStackScreenProps<
  SessionsStackParamList,
  'SessionDetails'
>;

export default function SessionDetailsScreen({ route }: Props) {
  const { sessionId } = route.params;

  const session = sessions.find(
    (item) => item.id === sessionId
  );

  if (!session) {
    return (
      <View style={styles.empty}>
        <Text>Session not found.</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
    >
      <View
        style={[
          styles.header,
          { backgroundColor: session.color },
        ]}
      >
        <Text style={styles.category}>
          {session.category}
        </Text>

        <Text style={styles.title}>
          {session.subject}
        </Text>

        <Text style={styles.tutor}>
          {session.tutor}
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>
          About this session
        </Text>

        <Text style={styles.description}>
          {session.description}
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>
          Session information
        </Text>

        <View style={styles.infoRow}>
          <Ionicons
            name="calendar-outline"
            size={24}
            color="#2563EB"
          />
          <View style={styles.infoContent}>
            <Text style={styles.label}>Day</Text>
            <Text style={styles.value}>
              {session.day}
            </Text>
          </View>
        </View>

        <View style={styles.infoRow}>
          <Ionicons
            name="time-outline"
            size={24}
            color="#2563EB"
          />
          <View style={styles.infoContent}>
            <Text style={styles.label}>Time</Text>
            <Text style={styles.value}>
              {session.start_time} - {session.end_time}
            </Text>
          </View>
        </View>

        <View style={styles.infoRow}>
          <Ionicons
            name="location-outline"
            size={24}
            color="#2563EB"
          />
          <View style={styles.infoContent}>
            <Text style={styles.label}>Location</Text>
            <Text style={styles.value}>
              {session.room}
            </Text>
          </View>
        </View>

        <View style={styles.infoRow}>
          <Ionicons
            name="people-outline"
            size={24}
            color="#16A34A"
          />
          <View style={styles.infoContent}>
            <Text style={styles.label}>
              Available seats
            </Text>
            <Text style={styles.value}>
              {session.seats} seats
            </Text>
          </View>
        </View>
      </View>

      <Pressable
        style={styles.button}
        onPress={() =>
          Alert.alert(
            'Booking',
            'Booking form will be available in Stage 6.'
          )
        }
      >
        <Ionicons
          name="calendar-outline"
          size={22}
          color="#FFFFFF"
        />
        <Text style={styles.buttonText}>
          Book Session
        </Text>
      </Pressable>
    </ScrollView>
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
  header: {
    borderRadius: 16,
    padding: 24,
    marginBottom: 16,
  },
  category: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 10,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  tutor: {
    fontSize: 16,
    color: '#FFFFFF',
    marginTop: 8,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 19,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 16,
  },
  description: {
    fontSize: 15,
    color: '#475569',
    lineHeight: 24,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: 18,
  },
  infoContent: {
    flex: 1,
  },
  label: {
    fontSize: 13,
    color: '#64748B',
  },
  value: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0F172A',
    marginTop: 4,
  },
  button: {
    backgroundColor: '#2563EB',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  empty: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
