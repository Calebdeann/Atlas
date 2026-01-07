# Smokeless - Full-Stack Setup Guide

## 🎯 Overview

Complete authentication and backend infrastructure for the Smokeless app using:
- **Backend**: Express + TypeScript + Prisma + Supabase
- **Frontend**: React Native (Expo) + Supabase Auth + React Query
- **Database**: PostgreSQL (hosted on Supabase)
- **Auth**: Google & Apple OAuth via Supabase

---

## 📁 Project Structure

```
Smokeless/
├── backend/
│   ├── src/
│   │   ├── index.ts                 # Express server
│   │   ├── config.ts                # Environment config
│   │   ├── middleware/
│   │   │   └── auth.middleware.ts   # JWT auth middleware
│   │   ├── routes/
│   │   │   ├── index.ts             # Route aggregator
│   │   │   ├── auth.routes.ts       # Signup/login
│   │   │   ├── user.routes.ts       # User profile & onboarding
│   │   │   ├── timer.routes.ts      # Smokeless timer
│   │   │   ├── checkin.routes.ts    # Daily check-ins
│   │   │   └── craving.routes.ts    # Craving logs
│   │   └── lib/
│   │       └── prisma.ts            # Prisma client singleton
│   ├── prisma/
│   │   └── schema.prisma            # Database schema
│   ├── .env                         # Environment variables
│   ├── package.json
│   └── tsconfig.json
│
└── frontend/
    ├── lib/
    │   ├── supabase.ts              # Supabase client
    │   ├── api.ts                   # API functions
    │   ├── queryClient.ts           # React Query config
    │   └── queryKeys.ts             # Query key definitions
    ├── contexts/
    │   ├── AuthContext.tsx          # Auth state management
    │   └── OnboardingContext.tsx    # Onboarding flow state
    ├── hooks/
    │   ├── useProfile.ts            # User profile hooks
    │   ├── useTimer.ts              # Timer hooks
    │   ├── useCheckIn.ts            # Check-in hooks
    │   └── useCraving.ts            # Craving log hooks
    ├── components/onboarding/phases/
    │   └── E3-Login.tsx             # Login screen with OAuth
    ├── utils/
    │   └── env.ts                   # Environment config
    ├── .env                         # Environment variables
    └── package.json
```

---

## 🗄️ Database Schema

### **Models Created:**

1. **User** - Linked to Supabase auth.users
   - `id`, `email`, `createdAt`, `updatedAt`

2. **OnboardingData** - User's onboarding responses
   - Personal info: `name`, `age`, `ageStarted`
   - Motivations: `whyStarted[]`, `runningFrom[]`, `values[]`
   - Triggers: `cravingTriggers[]`
   - Commitment: `hasSignedCommitment`, `subscriptionPurchased`
   - Metadata: `quitDate`, `reviewRequested`

3. **SmokelessTimer** - Quit progress tracking
   - Timer: `quitDate`, `timerStarted`
   - Settings: `cigarettesPerDay`, `costPerPack`, `cigarettesPerPack`
   - Stats: `timeSmokeFree`, `cigarettesAvoided`, `moneySaved`, `lifeYearsRegained`

4. **DailyCheckIn** - Daily mood and progress
   - `date`, `mood`, `cravings`, `activities[]`, `notes`

5. **CravingLog** - Panic flow and craving tracking
   - Event: `timestamp`, `intensity`, `trigger`, `location`, `emotion`
   - Response: `coping[]`, `panicFlowUsed`, `overcome`, `notes`

---

## 🔧 Setup Instructions

### **1. Backend Setup**

```bash
cd backend

# Install dependencies
npm install

# Configure database connection
# Edit .env with your actual database password (see below)

# Generate Prisma client
npx prisma generate

# Push schema to database
npx prisma db push

# Start development server
npm run dev
```

**Server runs on:** `http://localhost:3005`

### **2. Frontend Setup**

```bash
cd frontend

# Install dependencies (already done)
npm install

# Environment variables are already configured in .env

# Start Expo dev server
npm start
```

---

## 🔐 Environment Variables

### **Backend (.env)**

You need to get the **actual database password** from Supabase:

1. Go to [Supabase Dashboard](https://supabase.com/dashboard/project/tdrajarceizbixqudwyn)
2. Navigate to **Settings** → **Database**
3. Copy the **Connection String** (URI format)
4. Replace `[YOUR-PASSWORD]` in the `.env` file

```bash
# Database (Supabase PostgreSQL)
DATABASE_URL="postgresql://postgres.tdrajarceizbixqudwyn:[YOUR-PASSWORD]@aws-0-us-east-1.pooler.supabase.com:6543/postgres?pgbouncer=true"
DIRECT_URL="postgresql://postgres.tdrajarceizbixqudwyn:[YOUR-PASSWORD]@aws-0-us-east-1.pooler.supabase.com:5432/postgres"

# Supabase
SUPABASE_URL="https://tdrajarceizbixqudwyn.supabase.co"
SUPABASE_JWT_SECRET="JjzVEiOcmLPyyL8OLVMnhTV3hjSCgWp3UHziak6xsAVk3YXUtsDmbHjM1S+wr7D2EE7kN/iBpE9A/VJPg7baEg=="
SUPABASE_SERVICE_ROLE_KEY="sb_secret_AEjBYJ5TNPpPuD52VxqjKA_UrjAw57T"

# Server
HOST="localhost"
PORT="3005"
NODE_ENV="development"

# Frontend URL (for CORS)
FRONTEND_URL="http://localhost:8081"
```

### **Frontend (.env)**

Already configured! ✅

```bash
# Supabase (public keys - safe to expose)
EXPO_PUBLIC_SUPABASE_URL=https://tdrajarceizbixqudwyn.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_EoaafkoTAzTQ3c1aAfLOLA_sZn6xE05

# Backend API
EXPO_PUBLIC_API_BASE_URL=http://localhost:3005

# Feature flags
EXPO_PUBLIC_DEV_MODE=true
```

---

## 🔑 OAuth Setup (Google & Apple)

### **Configure in Supabase Dashboard:**

1. Go to **Authentication** → **Providers**
2. Enable **Google** and **Apple** providers
3. Add OAuth credentials:

**Google:**
- Create OAuth 2.0 credentials in [Google Cloud Console](https://console.cloud.google.com/)
- Add authorized redirect URI: `https://tdrajarceizbixqudwyn.supabase.co/auth/v1/callback`

**Apple:**
- Set up Sign in with Apple in [Apple Developer](https://developer.apple.com/)
- Add return URL: `https://tdrajarceizbixqudwyn.supabase.co/auth/v1/callback`

---

## 🚀 API Endpoints

### **Authentication**
- `POST /auth/signup` - Create account with email/password
- `POST /auth/login` - Sign in with email/password

### **User**
- `GET /user/profile` - Get user profile (requires auth)
- `GET /user/onboarding` - Get onboarding data (requires auth)
- `POST /user/onboarding` - Save/update onboarding data (requires auth)

### **Timer**
- `POST /timer/start` - Initialize smokeless timer (requires auth)
- `GET /timer/stats` - Get current timer stats (requires auth)
- `PUT /timer/settings` - Update timer settings (requires auth)

### **Check-ins**
- `POST /checkin` - Create daily check-in (requires auth)
- `GET /checkin` - Get check-ins list (requires auth)
- `GET /checkin/today` - Get today's check-in (requires auth)
- `GET /checkin/stats` - Get check-in statistics (requires auth)

### **Cravings**
- `POST /craving` - Log a craving event (requires auth)
- `GET /craving` - Get cravings list (requires auth)
- `GET /craving/stats` - Get craving statistics (requires auth)
- `PATCH /craving/:id` - Update craving log (requires auth)

---

## 📱 Frontend Usage

### **Authentication**

```tsx
import { useAuth } from '@/contexts/AuthContext';

function MyComponent() {
  const { user, signInWithGoogle, signInWithApple, signOut } = useAuth();

  return (
    <View>
      {user ? (
        <>
          <Text>Logged in as: {user.email}</Text>
          <Button title="Sign Out" onPress={signOut} />
        </>
      ) : (
        <>
          <Button title="Sign in with Google" onPress={signInWithGoogle} />
          <Button title="Sign in with Apple" onPress={signInWithApple} />
        </>
      )}
    </View>
  );
}
```

### **Data Fetching with React Query**

```tsx
import { useTimerStats, useStartTimer } from '@/hooks/useTimer';

function TimerScreen() {
  const { data, isLoading } = useTimerStats();
  const startTimerMutation = useStartTimer();

  const handleStart = () => {
    startTimerMutation.mutate({
      quitDate: new Date().toISOString(),
      cigarettesPerDay: 20,
      costPerPack: 10,
    });
  };

  if (isLoading) return <LoadingSpinner />;

  return (
    <View>
      <Text>Days smoke-free: {data?.stats.days}</Text>
      <Text>Money saved: ${data?.stats.moneySaved}</Text>
    </View>
  );
}
```

### **API Calls (Low-level)**

```tsx
import { getProfile, updateOnboardingData } from '@/lib/api';

// Get profile
const profile = await getProfile();

// Update onboarding data
await updateOnboardingData({
  name: 'John',
  age: 30,
  whatToQuit: 'cigarettes',
});
```

---

## 🔒 Authentication Flow

1. **User completes onboarding** → Data stored in AsyncStorage locally
2. **Reaches E3 (Login screen)** → Signs in with Google/Apple OAuth
3. **After successful auth:**
   - All onboarding data synced to backend `/user/onboarding`
   - Timer initialized via `/timer/start`
   - User marked as `COMPLETE` in onboarding context
4. **Subsequent logins:**
   - Data fetched from backend using React Query
   - Cached locally for offline access

---

## 🧪 Testing

### **Test Backend API**

```bash
# Health check
curl http://localhost:3005

# Login (requires account)
curl -X POST http://localhost:3005/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "test@example.com", "password": "password"}'

# Get profile (requires auth token)
curl http://localhost:3005/user/profile \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### **Dev Mode Shortcuts**

The app includes a **DEV: Skip Login** button in development mode that bypasses authentication for testing.

---

## 🐛 Troubleshooting

### **Database Connection Error**

If you get `Tenant or user not found`:
1. Get the correct database password from Supabase Dashboard
2. URL-encode special characters in the password
3. Update both `DATABASE_URL` and `DIRECT_URL`

### **OAuth Not Working**

1. Verify OAuth credentials in Supabase Dashboard
2. Check redirect URIs match exactly
3. Ensure app bundle IDs are configured (for Apple)

### **API 401 Unauthorized**

1. Check if token is being sent in Authorization header
2. Verify JWT secret matches in backend `.env`
3. Try logging out and signing in again

---

## 📦 Dependencies

### **Backend**
- `express` - Web framework
- `@prisma/client` - Database ORM
- `@supabase/supabase-js` - Supabase client
- `typescript` - Type safety
- `tsx` - TypeScript execution
- `cors` - CORS middleware
- `dotenv` - Environment variables

### **Frontend**
- `@supabase/supabase-js` - Supabase auth client
- `@tanstack/react-query` - Data fetching/caching
- `@react-native-async-storage/async-storage` - Local storage
- `react-native-url-polyfill` - URL support for React Native
- `expo-apple-authentication` - Apple Sign In
- (Google OAuth via Supabase)

---

## 🚀 Next Steps

1. **Get database password** and update backend `.env`
2. **Run `npx prisma db push`** to create tables
3. **Configure OAuth** in Supabase Dashboard
4. **Start both servers** (backend + frontend)
5. **Test login flow** in the app

---

## 📞 Support

If you encounter issues:
1. Check environment variables are correct
2. Verify database connection string
3. Ensure OAuth providers are enabled in Supabase
4. Check backend logs for errors (`npm run dev`)
5. Check frontend console for API errors

---

## ✅ What's Implemented

- ✅ Full backend API with TypeScript + Express
- ✅ Prisma ORM with 5 database models
- ✅ Supabase authentication (Google & Apple OAuth)
- ✅ JWT-based auth middleware
- ✅ React Query for data fetching/caching
- ✅ Complete API layer with typed functions
- ✅ Auth integration in onboarding flow (E3)
- ✅ Environment configuration for both frontend/backend
- ✅ User profile & onboarding data sync
- ✅ Timer/stats tracking API
- ✅ Daily check-in API
- ✅ Craving log API (panic flow)

---

**Built with ❤️ for Smokeless**
