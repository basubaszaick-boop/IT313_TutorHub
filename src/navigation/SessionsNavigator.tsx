import { createNativeStackNavigator } from '@react-navigation/native-stack';

import SessionsScreen from '../screens/SessionsScreen';
import SessionDetailsScreen from '../screens/SessionDetailsScreen';
import BookingFormScreen from '../screens/BookingFormScreen';

import { SessionsStackParamList } from './types';

const Stack =
  createNativeStackNavigator<SessionsStackParamList>();

export default function SessionsNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerTintColor: '#2563EB',
        headerTitleStyle: {
          fontWeight: '700',
        },
        headerShadowVisible: false,
      }}
    >
      <Stack.Screen
        name="SessionsList"
        component={SessionsScreen}
        options={{
          headerShown: false,
        }}
      />

      <Stack.Screen
        name="SessionDetails"
        component={SessionDetailsScreen}
        options={{
          title: 'Session Details',
        }}
      />

      <Stack.Screen
        name="BookingForm"
        component={BookingFormScreen}
        options={{
          title: 'Book Session',
        }}
      />
    </Stack.Navigator>
  );
}