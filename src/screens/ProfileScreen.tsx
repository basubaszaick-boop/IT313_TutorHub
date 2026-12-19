import { useEffect, useRef, useState } from 'react';

import {
  ActivityIndicator,
  Alert,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import AsyncStorage from '@react-native-async-storage/async-storage';

import * as ImagePicker from 'expo-image-picker';
import * as Notifications from 'expo-notifications';

import { useAuth } from '../context/AuthContext';

import {
  getAllReminders,
  removeReminder,
} from '../services/reminderStorage';

export default function ProfileScreen() {
  const { user, signOut } = useAuth();

  const [profilePhoto, setProfilePhoto] =
    useState<string | null>(null);

  const [loadingPhoto, setLoadingPhoto] =
    useState(true);

  const [updatingPhoto, setUpdatingPhoto] =
    useState(false);

  const [signingOut, setSigningOut] =
    useState(false);

  const actionLock = useRef(false);

  const userId = user?.id;

  const fullName =
    user?.user_metadata?.full_name || 'Student';

  const email =
    user?.email || 'No email available';

  const photoStorageKey = userId
    ? `@tutorhub/profile-photo/${userId}`
    : null;

  const isBusy =
    loadingPhoto ||
    updatingPhoto ||
    signingOut;

  // LOAD SAVED PROFILE PHOTO

  useEffect(() => {
    let active = true;

    setProfilePhoto(null);
    setLoadingPhoto(true);

    async function loadProfilePhoto() {
      try {
        if (!photoStorageKey) {
          return;
        }

        const savedPhoto =
          await AsyncStorage.getItem(
            photoStorageKey
          );

        if (active && savedPhoto) {
          setProfilePhoto(savedPhoto);
        }
      } catch {
        if (active) {
          Alert.alert(
            'Profile Error',
            'Unable to load your saved profile photo.'
          );
        }
      } finally {
        if (active) {
          setLoadingPhoto(false);
        }
      }
    }

    void loadProfilePhoto();

    return () => {
      active = false;
    };
  }, [photoStorageKey]);

  // SELECT PROFILE PHOTO

  const handleChangePhoto = async () => {
    if (
      !photoStorageKey ||
      isBusy ||
      actionLock.current
    ) {
      return;
    }

    actionLock.current = true;
    setUpdatingPhoto(true);

    try {
      const permission =
        await ImagePicker
          .requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        Alert.alert(
          'Permission Required',
          'Please allow TutorHub to access your photo library.'
        );

        return;
      }

      const result =
        await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ['images'],
          allowsEditing: true,
          aspect: [1, 1],
          quality: 0.3,
          base64: true,
        });

      if (result.canceled) {
        return;
      }

      const asset = result.assets[0];

      if (!asset?.base64) {
        throw new Error(
          'Unable to process the selected image.'
        );
      }

      // Store image data instead of a temporary
      // image picker cache URI.

      const imageData =
        `data:image/jpeg;base64,${asset.base64}`;

      if (imageData.length > 1500000) {
        throw new Error(
          'The selected image is too large. Please choose a smaller photo.'
        );
      }

      await AsyncStorage.setItem(
        photoStorageKey,
        imageData
      );

      setProfilePhoto(imageData);

      Alert.alert(
        'Profile Updated',
        'Your profile photo has been saved.'
      );
    } catch (error) {
      Alert.alert(
        'Photo Error',
        error instanceof Error
          ? error.message
          : 'Unable to update your profile photo.'
      );
    } finally {
      setUpdatingPhoto(false);
      actionLock.current = false;
    }
  };

  // REMOVE PROFILE PHOTO

  const handleRemovePhoto = () => {
    if (
      !photoStorageKey ||
      isBusy ||
      actionLock.current
    ) {
      return;
    }

    Alert.alert(
      'Remove Profile Photo',
      'Are you sure you want to remove your profile photo?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Remove',
          style: 'destructive',

          onPress: async () => {
            if (actionLock.current) {
              return;
            }

            actionLock.current = true;
            setUpdatingPhoto(true);

            try {
              await AsyncStorage.removeItem(
                photoStorageKey
              );

              setProfilePhoto(null);

              Alert.alert(
                'Photo Removed',
                'Your profile photo has been removed.'
              );
            } catch {
              Alert.alert(
                'Photo Error',
                'Unable to remove your profile photo.'
              );
            } finally {
              setUpdatingPhoto(false);
              actionLock.current = false;
            }
          },
        },
      ]
    );
  };

  // SIGN OUT

  const handleSignOut = () => {
    if (
      !userId ||
      isBusy ||
      actionLock.current
    ) {
      return;
    }

    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out of TutorHub? Your scheduled reminders on this device will be cancelled.',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Sign Out',
          style: 'destructive',

          onPress: async () => {
            if (actionLock.current) {
              return;
            }

            actionLock.current = true;
            setSigningOut(true);

            try {
              // Cancel reminders belonging
              // to the current student only.

              const reminders =
                await getAllReminders(userId);

              for (
                const reminder of
                Object.values(reminders)
              ) {
                await Notifications
                  .cancelScheduledNotificationAsync(
                    reminder.notificationId
                  );

                await removeReminder(
                  userId,
                  reminder.bookingId
                );
              }

              // Keep the saved profile photo
              // for the next login.

              await signOut();
            } catch (error) {
              Alert.alert(
                'Sign Out Failed',
                error instanceof Error
                  ? error.message
                  : 'Unable to sign out. Please try again.'
              );
            } finally {
              setSigningOut(false);
              actionLock.current = false;
            }
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView
      style={styles.container}
      edges={['top']}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* HEADER */}

        <Text style={styles.title}>
          Profile
        </Text>

        <Text style={styles.subtitle}>
          Manage your TutorHub account
        </Text>

        {/* PROFILE CARD */}

        <View style={styles.card}>
          <View style={styles.avatarContainer}>
            <View style={styles.avatar}>
              {loadingPhoto || updatingPhoto ? (
                <ActivityIndicator
                  size="large"
                  color="#2563EB"
                />
              ) : profilePhoto ? (
                <Image
                  source={{
                    uri: profilePhoto,
                  }}
                  style={styles.avatarImage}
                  resizeMode="cover"
                />
              ) : (
                <Ionicons
                  name="person"
                  size={48}
                  color="#2563EB"
                />
              )}
            </View>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Change profile photo"
              disabled={isBusy}
              onPress={() => {
                void handleChangePhoto();
              }}
              style={styles.cameraButton}
            >
              <Ionicons
                name="camera"
                size={20}
                color="#FFFFFF"
              />
            </Pressable>
          </View>

          <Pressable
            disabled={isBusy}
            onPress={() => {
              void handleChangePhoto();
            }}
          >
            <Text style={styles.changePhotoText}>
              {updatingPhoto
                ? 'Updating photo...'
                : 'Change Profile Photo'}
            </Text>
          </Pressable>

          {profilePhoto && (
            <Pressable
              disabled={isBusy}
              onPress={handleRemovePhoto}
            >
              <Text style={styles.removePhotoText}>
                Remove Photo
              </Text>
            </Pressable>
          )}

          <Text style={styles.name}>
            {fullName}
          </Text>

          <Text style={styles.description}>
            {email}
          </Text>

          <View style={styles.studentBadge}>
            <Ionicons
              name="shield-checkmark"
              size={16}
              color="#15803D"
            />

            <Text style={styles.badgeText}>
              Authenticated Student
            </Text>
          </View>
        </View>

        {/* ACCOUNT INFORMATION */}

        <View style={styles.infoCard}>
          <Text style={styles.sectionTitle}>
            Account Information
          </Text>

          <View style={styles.infoRow}>
            <View style={styles.infoIcon}>
              <Ionicons
                name="person-outline"
                size={22}
                color="#2563EB"
              />
            </View>

            <View style={styles.infoContent}>
              <Text style={styles.label}>
                Full Name
              </Text>

              <Text style={styles.value}>
                {fullName}
              </Text>
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.infoRow}>
            <View style={styles.infoIcon}>
              <Ionicons
                name="mail-outline"
                size={22}
                color="#2563EB"
              />
            </View>

            <View style={styles.infoContent}>
              <Text style={styles.label}>
                Email Address
              </Text>

              <Text style={styles.value}>
                {email}
              </Text>
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.infoRow}>
            <View style={styles.infoIcon}>
              <Ionicons
                name="school-outline"
                size={22}
                color="#2563EB"
              />
            </View>

            <View style={styles.infoContent}>
              <Text style={styles.label}>
                Account Type
              </Text>

              <Text style={styles.value}>
                Student
              </Text>
            </View>
          </View>
        </View>

        {/* APPLICATION INFORMATION */}

        <View style={styles.infoCard}>
          <Text style={styles.sectionTitle}>
            Application Information
          </Text>

          <View style={styles.infoRow}>
            <View style={styles.infoIcon}>
              <Ionicons
                name="phone-portrait-outline"
                size={22}
                color="#2563EB"
              />
            </View>

            <View style={styles.infoContent}>
              <Text style={styles.label}>
                Application
              </Text>

              <Text style={styles.value}>
                TutorHub
              </Text>
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.infoRow}>
            <View style={styles.infoIcon}>
              <Ionicons
                name="information-circle-outline"
                size={22}
                color="#2563EB"
              />
            </View>

            <View style={styles.infoContent}>
              <Text style={styles.label}>
                Version
              </Text>

              <Text style={styles.value}>
                1.0.0
              </Text>
            </View>
          </View>
        </View>

        {/* SIGN OUT BUTTON */}

        <Pressable
          accessibilityRole="button"
          disabled={isBusy}
          onPress={handleSignOut}
          style={({ pressed }) => [
            styles.logoutButton,
            isBusy && styles.disabledButton,
            pressed && styles.pressed,
          ]}
        >
          {signingOut ? (
            <ActivityIndicator
              size="small"
              color="#DC2626"
            />
          ) : (
            <Ionicons
              name="log-out-outline"
              size={24}
              color="#DC2626"
            />
          )}

          <Text style={styles.logoutText}>
            {signingOut
              ? 'Signing Out...'
              : 'Sign Out'}
          </Text>
        </Pressable>

        {/* FOOTER */}

        <Text style={styles.footer}>
          TutorHub · Campus Peer Tutoring
        </Text>

        <Text style={styles.footerSubtext}>
          IT313 Mobile Programming
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F1F5F9',
  },

  content: {
    padding: 20,
    paddingBottom: 32,
  },

  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#2563EB',
  },

  subtitle: {
    fontSize: 14,
    color: '#64748B',
    marginTop: 4,
    marginBottom: 24,
  },

  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 24,
    alignItems: 'center',
  },

  avatarContainer: {
    position: 'relative',
    marginBottom: 14,
  },

  avatar: {
    width: 104,
    height: 104,
    borderRadius: 52,
    backgroundColor: '#DBEAFE',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    borderWidth: 3,
    borderColor: '#BFDBFE',
  },

  avatarImage: {
    width: '100%',
    height: '100%',
  },

  cameraButton: {
    position: 'absolute',
    right: -2,
    bottom: -2,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#2563EB',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: '#FFFFFF',
  },

  changePhotoText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#2563EB',
  },

  removePhotoText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#DC2626',
    marginTop: 10,
  },

  name: {
    fontSize: 23,
    fontWeight: '700',
    color: '#0F172A',
    marginTop: 20,
    textAlign: 'center',
  },

  description: {
    fontSize: 14,
    color: '#64748B',
    marginTop: 6,
    textAlign: 'center',
  },

  studentBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0FDF4',
    borderWidth: 1,
    borderColor: '#BBF7D0',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 7,
    marginTop: 16,
    gap: 6,
  },

  badgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#15803D',
  },

  infoCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 20,
    marginTop: 16,
  },

  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 18,
  },

  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },

  infoIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
  },

  infoContent: {
    flex: 1,
  },

  label: {
    fontSize: 12,
    color: '#64748B',
    marginBottom: 4,
  },

  value: {
    fontSize: 15,
    fontWeight: '600',
    color: '#0F172A',
  },

  divider: {
    height: 1,
    backgroundColor: '#E2E8F0',
    marginVertical: 16,
  },

  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 12,
    paddingVertical: 16,
    marginTop: 24,
    gap: 10,
  },

  logoutText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#DC2626',
  },

  disabledButton: {
    opacity: 0.6,
  },

  pressed: {
    opacity: 0.8,
  },

  footer: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748B',
    textAlign: 'center',
    marginTop: 28,
  },

  footerSubtext: {
    fontSize: 11,
    color: '#94A3B8',
    textAlign: 'center',
    marginTop: 5,
  },
});