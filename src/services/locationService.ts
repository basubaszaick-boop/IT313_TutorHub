import * as Location from 'expo-location';

import {
  calculateDistance,
  isWithinCheckInRadius,
} from '../utils/distance';

export type CheckInLocationResult = {
  distance: number;
  isWithinRadius: boolean;
  accuracy: number | null;
};

export async function verifyCheckInLocation(
  sessionLat: number,
  sessionLng: number
): Promise<CheckInLocationResult> {
  const permission =
    await Location.requestForegroundPermissionsAsync();

  if (permission.status !== 'granted') {
    throw new Error(
      'Location permission is required to check in. Please allow location access in your device settings.'
    );
  }

  const locationEnabled =
    await Location.hasServicesEnabledAsync();

  if (!locationEnabled) {
    throw new Error(
      'Location services are disabled. Please turn on your GPS and try again.'
    );
  }

  const currentLocation =
    await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.High,
    });

  const { latitude, longitude, accuracy } =
    currentLocation.coords;

  const distance = calculateDistance(
    latitude,
    longitude,
    sessionLat,
    sessionLng
  );

  return {
    distance,
    isWithinRadius:
      isWithinCheckInRadius(distance),
    accuracy,
  };
}