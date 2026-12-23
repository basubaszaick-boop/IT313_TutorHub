import { useMemo } from 'react';

import {
  ActivityIndicator,
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import SessionCard from '../components/SessionCard';

import { useSessions } from '../hooks/useSessions';
import { useBookings } from '../hooks/useBookings';

import { useFilterStore } from '../store/useFilterStore';

import { filterSessions } from '../utils/filterSessions';
import { hasScheduleConflict } from '../utils/scheduleConflict';

import type { CategoryFilter } from '../types/tutoring';
import type { SessionsStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<
  SessionsStackParamList,
  'SessionsList'
>;

const categories: CategoryFilter[] = [
  'All',
  'Programming',
  'Math',
  'Science',
  'Languages',
  'Business',
];

export default function SessionsScreen({
  navigation,
}: Props) {

  const search = useFilterStore(
    (state) => state.search
  );

  const category = useFilterStore(
    (state) => state.category
  );

  const setSearch = useFilterStore(
    (state) => state.setSearch
  );

  const setCategory = useFilterStore(
    (state) => state.setCategory
  );

  const resetFilters = useFilterStore(
    (state) => state.resetFilters
  );

  const {
    data: sessions = [],
    isPending,
    isError,
    error,
    isRefetching,
    refetch,
  } = useSessions();

  const {
    data: bookings = [],
    isPending: isBookingsPending,
    isError: isBookingsError,
    isRefetching: isBookingsRefetching,
    refetch: refetchBookings,
  } = useBookings();

  // Identify booked sessions

  const bookedSessionIds = useMemo(
    () =>
      new Set(
        bookings.map(
          (booking) => booking.session_id
        )
      ),
    [bookings]
  );

  // Identify sessions with overlapping schedules

  const conflictingSessionIds = useMemo(
    () =>
      new Set(
        sessions
          .filter(
            (session) =>
              !bookedSessionIds.has(session.id) &&
              bookings.some(
                (booking) =>
                  booking.session &&
                  hasScheduleConflict(
                    session,
                    booking.session
                  )
              )
          )
          .map((session) => session.id)
      ),
    [sessions, bookings, bookedSessionIds]
  );

  // Search and category filtering

  const filteredSessions = useMemo(
    () =>
      filterSessions(
        sessions,
        search,
        category
      ),
    [sessions, search, category]
  );

  const refreshAll = async () => {
    await Promise.all([
      refetch(),
      refetchBookings(),
    ]);
  };

  return (
    <SafeAreaView
      style={styles.container}
      edges={['top']}
    >
      {/* HEADER */}

      <View style={styles.header}>
        <Text style={styles.title}>
          TutorHub
        </Text>

        <Text style={styles.subtitle}>
          Find and book a tutoring session
        </Text>
      </View>

      {/* SEARCH BAR */}

      <View style={styles.searchContainer}>
        <Ionicons
          name="search-outline"
          size={22}
          color="#64748B"
        />

        <TextInput
          style={styles.searchInput}
          placeholder="Search sessions..."
          placeholderTextColor="#94A3B8"
          value={search}
          onChangeText={setSearch}
          autoCapitalize="none"
        />

        {search.length > 0 && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Clear search"
            onPress={() => setSearch('')}
          >
            <Ionicons
              name="close-circle"
              size={22}
              color="#64748B"
            />
          </Pressable>
        )}
      </View>

      {/* CATEGORY FILTERS */}

      <View style={styles.filterContainer}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={
            styles.categoryList
          }
        >
          {categories.map((item) => (
            <Pressable
              key={item}
              accessibilityRole="button"
              accessibilityState={{
                selected: category === item,
              }}
              onPress={() => setCategory(item)}
              style={[
                styles.categoryChip,
                category === item &&
                  styles.activeChip,
              ]}
            >
              <Text
                style={[
                  styles.categoryText,
                  category === item &&
                    styles.activeText,
                ]}
              >
                {item}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      {/* LOADING STATE */}

      {isPending ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator
            size="large"
            color="#2563EB"
          />

          <Text style={styles.statusText}>
            Loading tutoring sessions...
          </Text>
        </View>
      ) : isError && sessions.length === 0 ? (
        <View style={styles.centerContainer}>
          <Ionicons
            name="cloud-offline-outline"
            size={56}
            color="#94A3B8"
          />

          <Text style={styles.emptyTitle}>
            Unable to load sessions
          </Text>

          <Text style={styles.statusText}>
            {error?.message ||
              'Please check your connection.'}
          </Text>

          <Pressable
            style={styles.retryButton}
            onPress={() => {
              void refreshAll();
            }}
          >
            <Text style={styles.retryText}>
              Try Again
            </Text>
          </Pressable>
        </View>
      ) : (
        <>
          {/* RESULTS HEADER */}

          <View style={styles.resultsHeader}>
            <Text style={styles.resultsText}>
              {filteredSessions.length}{' '}
              {filteredSessions.length === 1
                ? 'session'
                : 'sessions'}{' '}
              found
            </Text>

            <View style={styles.liveContainer}>
              <View
                style={[
                  styles.liveDot,
                  isError && styles.offlineDot,
                ]}
              />

              <Text
                style={[
                  styles.liveText,
                  isError && styles.offlineText,
                ]}
              >
                {isError
                  ? 'Cached'
                  : 'Supabase'}
              </Text>
            </View>
          </View>

          {/* REFRESH ERROR */}

          {isError && (
            <Text style={styles.refreshError}>
              Refresh failed. Showing previously
              loaded sessions.
            </Text>
          )}

          {/* BOOKING STATUS */}

          {isBookingsPending && (
            <Text style={styles.bookingStatus}>
              Checking booking status...
            </Text>
          )}

          {isBookingsError && (
            <Text style={styles.refreshError}>
              Unable to refresh booking status.
              Pull down to try again.
            </Text>
          )}

          {/* SESSION LIST */}

          <FlatList
            data={filteredSessions}
            extraData={bookings}
            keyExtractor={(item) =>
              String(item.id)
            }
            contentContainerStyle={[
              styles.listContent,
              filteredSessions.length === 0 &&
                styles.emptyList,
            ]}
            refreshing={
              isRefetching ||
              isBookingsRefetching
            }
            onRefresh={() => {
              void refreshAll();
            }}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            renderItem={({ item }) => (
              <SessionCard
                session={item}
                booked={bookedSessionIds.has(
                  item.id
                )}
                conflict={conflictingSessionIds.has(
                  item.id
                )}
                onPress={() =>
                  navigation.navigate(
                    'SessionDetails',
                    {
                      sessionId: item.id,
                    }
                  )
                }
              />
            )}
            ListEmptyComponent={
              <View style={styles.centerContainer}>
                <Ionicons
                  name="search-outline"
                  size={56}
                  color="#94A3B8"
                />

                <Text style={styles.emptyTitle}>
                  No sessions found
                </Text>

                <Text style={styles.statusText}>
                  Try another search or category.
                </Text>

                <Pressable
                  style={styles.retryButton}
                  onPress={resetFilters}
                >
                  <Text style={styles.retryText}>
                    Clear Filters
                  </Text>
                </Pressable>
              </View>
            }
          />
        </>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },

  header: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 20,
  },

  title: {
    fontSize: 30,
    fontWeight: 'bold',
    color: '#0F172A',
  },

  subtitle: {
    fontSize: 15,
    color: '#64748B',
    marginTop: 4,
  },

  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    minHeight: 52,
  },

  searchInput: {
    flex: 1,
    fontSize: 15,
    color: '#0F172A',
    paddingHorizontal: 10,
    paddingVertical: 12,
  },

  filterContainer: {
    marginTop: 16,
  },

  categoryList: {
    paddingHorizontal: 20,
    gap: 8,
  },

  categoryChip: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
  },

  activeChip: {
    backgroundColor: '#2563EB',
    borderColor: '#2563EB',
  },

  categoryText: {
    color: '#475569',
    fontSize: 14,
    fontWeight: '500',
  },

  activeText: {
    color: '#FFFFFF',
  },

  resultsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginTop: 20,
    marginBottom: 12,
  },

  resultsText: {
    fontSize: 14,
    color: '#64748B',
    fontWeight: '500',
  },

  liveContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },

  liveDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#16A34A',
  },

  liveText: {
    fontSize: 12,
    color: '#16A34A',
    fontWeight: '600',
  },

  offlineDot: {
    backgroundColor: '#D97706',
  },

  offlineText: {
    color: '#B45309',
  },

  bookingStatus: {
    fontSize: 13,
    color: '#64748B',
    paddingHorizontal: 20,
    marginBottom: 12,
  },

  refreshError: {
    color: '#B45309',
    fontSize: 13,
    paddingHorizontal: 20,
    marginBottom: 12,
  },

  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 20,
    gap: 12,
  },

  emptyList: {
    flexGrow: 1,
  },

  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },

  statusText: {
    color: '#64748B',
    fontSize: 15,
    textAlign: 'center',
    marginTop: 12,
  },

  emptyTitle: {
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
    borderRadius: 10,
    marginTop: 20,
  },

  retryText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },

});