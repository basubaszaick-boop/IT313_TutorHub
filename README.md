<p align="center">
  <img src="assets/logo.png" alt="TutorHub Logo" width="120">
</p>

# TutorHub

### Campus Peer Tutoring Application

**IT313 – Mobile Programming Performance Innovative Task**

## Project Description

TutorHub is a mobile application designed to help students discover, book, and attend peer tutoring sessions while managing their schedules, reminders, and personal profiles.

## Application Screenshots

| Login | Create Account | Sessions |
| :---: | :---: | :---: |
| <img src="screenshot/login.png" width="220"> | <img src="screenshot/create%20account.png" width="220"> | <img src="screenshot/session.png" width="220"> |

| Session Details | My Bookings | Profile |
| :---: | :---: | :---: |
| <img src="screenshot/sessiondetails.png" width="220"> | <img src="screenshot/mybooking.png" width="220"> | <img src="screenshot/profile.png" width="220"> |

## Application Features

- Student account registration and login.
- Browse available peer tutoring sessions.
- Search sessions by subject or tutor.
- Filter sessions by category.
- View session information, schedules, and available seats.
- Book tutoring sessions.
- Booking form validation.
- Schedule conflict detection.
- Duplicate booking prevention.
- View and cancel personal bookings.
- GPS-based check-in within 200 meters.
- Local reminder notifications.
- Profile photo selection.
- Persistent authentication and search filters.
- Open tutoring locations in Google Maps.
- Logout functionality.

## Technologies Used

| Technology | Purpose |
|---|---|
| React Native | Mobile application development |
| Expo SDK 58 | Development and native device integration |
| TypeScript | Type safety and code organization |
| React Navigation 7 | Stack and bottom tab navigation |
| Zustand | Search and category filter state management |
| TanStack React Query | Server data fetching, caching, and mutations |
| Supabase | Database and user authentication |
| AsyncStorage | Local data persistence |
| React Hook Form | Booking form management |
| Zod | Input validation |
| Expo Location | GPS location and check-in |
| Expo Notifications | Local session reminders |
| Expo Image Picker | Profile photo selection |
| Expo Vector Icons | Application icons |
| Expo Build Properties | Android native build configuration |
| EAS Build | Android APK generation |
| Git and GitHub | Version control and repository hosting |

## Project Structure

```text
TutorHub/
├── assets/
│   └── logo.png
├── screenshot/
│   ├── create account.png
│   ├── login.png
│   ├── mybooking.png
│   ├── profile.png
│   ├── session.png
│   └── sessiondetails.png
├── src/
│   ├── api/
│   │   ├── bookings.ts
│   │   └── sessions.ts
│   ├── components/
│   │   └── SessionCard.tsx
│   ├── context/
│   │   └── AuthContext.tsx
│   ├── data/
│   │   └── sessions.ts
│   ├── hooks/
│   │   ├── useBookings.ts
│   │   └── useSessions.ts
│   ├── lib/
│   │   ├── auth.ts
│   │   └── supabase.ts
│   ├── navigation/
│   │   ├── AuthNavigator.tsx
│   │   ├── RootNavigator.tsx
│   │   ├── SessionsNavigator.tsx
│   │   └── types.ts
│   ├── screens/
│   │   ├── BookingFormScreen.tsx
│   │   ├── LoginScreen.tsx
│   │   ├── MyBookingsScreen.tsx
│   │   ├── ProfileScreen.tsx
│   │   ├── RegisterScreen.tsx
│   │   ├── SessionDetailsScreen.tsx
│   │   └── SessionsScreen.tsx
│   ├── services/
│   │   ├── locationService.ts
│   │   ├── notificationService.ts
│   │   └── reminderStorage.ts
│   ├── store/
│   │   └── useFilterStore.ts
│   ├── types/
│   │   └── tutoring.ts
│   └── utils/
│       ├── bookingSchema.ts
│       ├── distance.ts
│       ├── filterSessions.ts
│       └── scheduleConflict.ts
├── supabase/
│   └── schema.sql
├── App.tsx
├── app.json
├── eas.json
├── package.json
├── tsconfig.json
├── .env.example
└── README.md
```

The final repository should include the complete Supabase schema and environment variable example.

## Navigation Structure

TutorHub uses React Navigation 7 with native stack navigation and bottom tab navigation.

```text
App
│
├── Authentication Navigator
│   ├── Login
│   └── Register
│
└── Root Navigator
    ├── Sessions
    │   ├── Sessions List
    │   ├── Session Details
    │   └── Booking Form
    │
    ├── My Bookings
    │
    └── Profile
```

The authentication state determines whether the application displays the authentication screens or the main navigation tabs.

### Route Parameters

| Screen | Parameters |
|---|---|
| Login | None |
| Register | None |
| Sessions List | None |
| Session Details | `{ sessionId: number }` |
| Booking Form | `{ sessionId: number }` |
| My Bookings | None |
| Profile | None |

The Session Details and Booking Form screens receive only the selected session ID.

## State Management

TutorHub separates different types of application state to maintain organized and manageable code.

| State | Management |
|---|---|
| Authentication | AuthContext and Supabase Auth |
| Search text | Zustand |
| Selected category | Zustand |
| Tutoring sessions | TanStack React Query |
| Student bookings | TanStack React Query |
| Booking form inputs | React Hook Form |
| Input validation | Zod |
| Profile photo reference | AsyncStorage |
| Notification records | AsyncStorage |

Zustand stores the search text and selected category because these values are shared across the sessions interface.

TanStack React Query handles sessions and bookings because they are retrieved from the Supabase database.

AuthContext manages the authenticated user and controls access to the main application.

AsyncStorage allows locally stored information to remain available after restarting the application.

## Database

TutorHub uses Supabase as its backend database and authentication provider.

### Sessions Table

The sessions table contains the available tutoring sessions.

| Column | Description |
|---|---|
| id | Session identifier |
| subject | Tutoring subject |
| tutor | Tutor name |
| category | Subject category |
| description | Session description |
| day | Scheduled day |
| start_time | Starting time |
| end_time | Ending time |
| room | Tutoring location |
| lat | Latitude |
| lng | Longitude |
| seats | Available seats |
| color | Session card color |

### Bookings Table

The bookings table contains the reservations made by registered students.

| Column | Description |
|---|---|
| id | Booking identifier |
| user_id | Authenticated user identifier |
| session_id | Selected session identifier |
| student_id | Student ID number |
| topic | Requested learning topic |
| checked_in | Check-in status |
| created_at | Booking creation timestamp |

### Row Level Security

The intended Supabase Row Level Security policies allow students to access and manage only their own booking records.

The booking policies cover:

- SELECT
- INSERT
- UPDATE
- DELETE

The condition for personal booking ownership is based on:

```sql
auth.uid() = user_id
```

The actual policies must be verified in the Supabase dashboard and included in `supabase/schema.sql`.

## Schedule Conflict Detection

TutorHub detects overlapping tutoring schedules before saving a booking.

Two sessions conflict when:

- Both sessions occur on the same day.
- The first session starts before the second session ends.
- The second session starts before the first session ends.

### Conflict Rule

```typescript
firstStart < secondEnd &&
secondStart < firstEnd
```

Sessions on different days do not conflict.

Sessions with matching ending and starting times do not conflict.

### Example

| Session | Day | Schedule |
|---|---|---|
| Data Structures | Monday | 3:00 PM - 4:30 PM |
| Calculus 1 | Monday | 3:30 PM - 5:00 PM |

These sessions overlap between 3:30 PM and 4:30 PM.

The application displays a conflict indicator and prevents the overlapping booking request.

## Application Enhancement

### Direct Google Maps Navigation

TutorHub provides an Open in Google Maps button on the Session Details screen.

This feature allows students to locate tutoring venues using their stored latitude and longitude coordinates.

It helps students find their assigned tutoring room without requiring an embedded Google Maps component.

The GPS check-in feature continues to calculate the distance between the student and the tutoring venue independently.

## GPS Check-In

TutorHub uses Expo Location to retrieve the current location of the student.

The distance between the student and tutoring room is calculated using the Haversine formula.

The student can successfully check in when the calculated distance is within 200 meters of the assigned tutoring venue.

## Reminder Notifications

TutorHub uses Expo Notifications to schedule local reminders for booked tutoring sessions.

For demonstration and testing purposes, the reminder is scheduled to appear 10 seconds after pressing the Remind Me button.

The scheduled notification can also be cancelled.

## Installation and Setup

### Requirements

- Node.js compatible with Expo SDK 58
- npm
- Visual Studio Code
- Expo Go
- Android device
- Supabase project

### Step 1: Install Dependencies

Open the project folder in Visual Studio Code and run:

```bash
npm install
```

### Step 2: Configure Environment Variables

Copy the `.env.example` file to `.env`.

For Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

The environment file should contain:

```env
EXPO_PUBLIC_SUPABASE_URL=your_supabase_project_url
EXPO_PUBLIC_SUPABASE_KEY=your_supabase_publishable_key
```

Replace the placeholder values with the corresponding Supabase project credentials.

Only use a Supabase publishable key in the mobile application.

Do not upload the real `.env` file or service role key to GitHub.

### Step 3: Configure Supabase Database

Open the Supabase SQL Editor and run the completed SQL statements provided in:

```text
supabase/schema.sql
```

The schema should create the necessary tables, Row Level Security policies, and sample tutoring sessions.

### Step 4: Run the Application

```bash
npx expo start
```

Scan the QR code using Expo Go to open the application.

## Demo Account

A test account can be created using the Create Account screen.

1. Register a student account.
2. Confirm the email address if required.
3. Log in using the registered account.
4. Browse and book tutoring sessions.

A dedicated demo account for grading should be provided privately to the instructor.

## Testing and Verification

### Verify Dependencies

```bash
npx expo install --check
```

### Expo Doctor

```bash
npx expo-doctor
```

Latest verification result:

```text
20/20 checks passed. No issues detected!
```

### TypeScript Verification

```bash
npx tsc --noEmit
```

The latest TypeScript verification completed without errors.

### Android Bundle Verification

```bash
npx expo export --platform android --output-dir .expo/verify-android --clear
```

The Android bundle was exported successfully.

### Automated Tests

The course requires Jest and React Native Testing Library tests for filtering, schedule conflicts, distance calculations, components, and screens.

After completing the test configuration and test files, run:

```bash
npm test
```

Automated test results are pending verification.

### Manual Testing Checklist

- [ ] Account registration
- [ ] Login and logout
- [ ] Session search and category filtering
- [ ] Session details navigation
- [ ] Booking form validation
- [ ] Successful booking
- [ ] Duplicate booking prevention
- [ ] Schedule conflict detection
- [ ] GPS check-in
- [ ] Reminder notification
- [ ] Booking cancellation
- [ ] Profile photo selection
- [ ] Google Maps navigation
- [ ] Authentication persistence
- [ ] Booking privacy between accounts
- [ ] Standalone APK operation

## Debugging Story

### Problem 1: Application Crash After Installation

#### Reproduce

The Android APK installed successfully, but the application immediately closed when opened.

The same project could run inside Expo Go.

#### Locate

Android Debug Bridge (ADB) was used to investigate the application crash.

The crash logs identified a native WorkManager initialization failure during application startup.

#### Explain

The failure occurred before the application's JavaScript interface loaded. Android release minification was suspected of contributing to the problem.

#### Fix

The Expo Build Properties package was installed:

```bash
npx expo install expo-build-properties
```

Android release minification and resource shrinking were disabled in `app.json`.

The application was rebuilt using EAS Build.

The next APK successfully opened and allowed the user to log in.

### Problem 2: Application Crash When Opening Session Details

#### Reproduce

After logging in successfully, selecting Data Structures caused the Android application to close.

#### Locate

The SessionDetailsScreen.tsx file contained a native MapView component from react-native-maps.

The application configuration did not contain a Google Maps API key.

#### Explain

The missing native Google Maps configuration was suspected of causing the Session Details screen to crash in the standalone Android APK.

#### Fix

The embedded MapView component was removed and replaced with an external Google Maps navigation button.

The unused react-native-maps package was also removed.

The project passed Expo Doctor, TypeScript verification, and Android bundle export before being rebuilt.

Runtime testing of the latest APK is required to confirm the solution.

## Android Application

| Information | Details |
|---|---|
| Application Name | TutorHub |
| Version | 1.0.0 |
| Platform | Android |
| Android Package | com.zaicky.tutorhub |
| Build Service | Expo EAS Build |
| Build Profile | Preview |
| Build Format | APK |

### Download APK

[Download TutorHub Android APK](https://expo.dev/accounts/zaicky/projects/zaicky/builds/d7456ab4-0df4-43f0-96c5-3e946b95a911)

### Installation Instructions

1. Open the APK download link on an Android device.
2. Download the application.
3. Allow installation from the selected source if prompted.
4. Install TutorHub.
5. Open the application.
6. Register or log in to an account.

The standalone application does not require Expo Go or a running development server.

An internet connection is required to access Supabase authentication and live database records.

## Build and Deployment

To generate an Android preview APK:

```bash
eas build --platform android --profile preview --clear-cache
```

The generated APK can be downloaded from the Expo EAS Build dashboard.

## Conclusion

TutorHub provides a mobile platform for students to discover and book peer tutoring sessions.

The application integrates mobile navigation, state management, database services, authentication, GPS-based check-in, local notifications, and schedule conflict detection.

Its goal is to make peer tutoring more accessible, organized, and convenient for students.

## Academic Information

- **Subject:** IT313 – Mobile Programming
- **Project:** TutorHub
- **Activity:** Performance Innovative Task
- **Institution:** University of Science and Technology of Southern Philippines