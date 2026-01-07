# 🏗️ Smokeless Architecture Overview

## System Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────────┐
│                         MOBILE APP (React Native + Expo)             │
│                                                                       │
│  ┌─────────────────────────────────────────────────────────────┐   │
│  │                    App Entry Point (_layout.tsx)             │   │
│  │                                                               │   │
│  │  ┌───────────────────────────────────────────────────────┐  │   │
│  │  │  PersistQueryClientProvider (React Query)             │  │   │
│  │  │  ├─ Cache Management                                  │  │   │
│  │  │  ├─ AsyncStorage Persistence                          │  │   │
│  │  │  └─ Auto Refetch & Retry                              │  │   │
│  │  │                                                         │  │   │
│  │  │  ┌─────────────────────────────────────────────────┐  │  │   │
│  │  │  │  AuthProvider (Supabase Auth)                   │  │  │   │
│  │  │  │  ├─ Google OAuth                                 │  │  │   │
│  │  │  │  ├─ Apple OAuth                                  │  │  │   │
│  │  │  │  ├─ Session Management                           │  │  │   │
│  │  │  │  └─ JWT Token Storage                            │  │  │   │
│  │  │  │                                                   │  │  │   │
│  │  │  │  ┌───────────────────────────────────────────┐  │  │  │   │
│  │  │  │  │  OnboardingProvider (Local State)         │  │  │  │   │
│  │  │  │  │  ├─ Phase Navigation (A1 → COMPLETE)      │  │  │  │   │
│  │  │  │  │  ├─ User Responses Storage                │  │  │  │   │
│  │  │  │  │  └─ AsyncStorage Persistence              │  │  │  │   │
│  │  │  │  │                                            │  │  │  │   │
│  │  │  │  │  ┌──────────────────────────────────┐    │  │  │  │   │
│  │  │  │  │  │  App Navigation                  │    │  │  │  │   │
│  │  │  │  │  │  ├─ Onboarding Flow (A-E)        │    │  │  │  │   │
│  │  │  │  │  │  └─ Main App (Tabs)              │    │  │  │  │   │
│  │  │  │  │  └──────────────────────────────────┘    │  │  │  │   │
│  │  │  │  └───────────────────────────────────────────┘  │  │  │   │
│  │  │  └─────────────────────────────────────────────────┘  │  │   │
│  │  └───────────────────────────────────────────────────────┘  │   │
│  └─────────────────────────────────────────────────────────────┘   │
│                                                                       │
│  ┌─────────────────────────────────────────────────────────────┐   │
│  │                    Frontend API Layer                        │   │
│  │                                                               │   │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │   │
│  │  │ useProfile() │  │  useTimer()  │  │useCheckIn()  │      │   │
│  │  │ useOnboarding│  │  useStart()  │  │useCraving()  │      │   │
│  │  │              │  │  useUpdate() │  │              │      │   │
│  │  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘      │   │
│  │         │                 │                 │                │   │
│  │         └─────────────────┴─────────────────┘                │   │
│  │                          │                                    │   │
│  │                          ▼                                    │   │
│  │               ┌──────────────────────┐                       │   │
│  │               │   lib/api.ts         │                       │   │
│  │               │  - getProfile()      │                       │   │
│  │               │  - startTimer()      │                       │   │
│  │               │  - createCheckIn()   │                       │   │
│  │               │  - logCraving()      │                       │   │
│  │               │  [+ Auth Token]      │                       │   │
│  │               └──────────┬───────────┘                       │   │
│  └────────────────────────────│─────────────────────────────────┘   │
└─────────────────────────────────│─────────────────────────────────────┘
                                  │
                                  │ HTTPS + JWT Bearer Token
                                  │
                                  ▼
┌─────────────────────────────────────────────────────────────────────┐
│                    BACKEND API (Express + TypeScript)                │
│                          http://localhost:3005                        │
│                                                                       │
│  ┌─────────────────────────────────────────────────────────────┐   │
│  │                      Express Middleware                      │   │
│  │  ┌────────────┐  ┌──────────────┐  ┌──────────────┐        │   │
│  │  │    CORS    │→│ Body Parser  │→│ Auth Verify   │        │   │
│  │  │  (Allow *)  │  │  (JSON)      │  │(JWT Token)   │        │   │
│  │  └────────────┘  └──────────────┘  └──────┬───────┘        │   │
│  └────────────────────────────────────────────┼───────────────────┘   │
│                                                │                       │
│  ┌────────────────────────────────────────────┼───────────────────┐   │
│  │                    Route Handlers           │                  │   │
│  │                                             ▼                  │   │
│  │  ┌────────────────────────────────────────────────────────┐  │   │
│  │  │  /auth/signup  - Create account + onboarding data     │  │   │
│  │  │  /auth/login   - Sign in with email/password          │  │   │
│  │  └────────────────────────────────────────────────────────┘  │   │
│  │                                                               │   │
│  │  ┌────────────────────────────────────────────────────────┐  │   │
│  │  │  /user/profile      - Get user info (🔒)              │  │   │
│  │  │  /user/onboarding   - Get/Update onboarding data (🔒) │  │   │
│  │  └────────────────────────────────────────────────────────┘  │   │
│  │                                                               │   │
│  │  ┌────────────────────────────────────────────────────────┐  │   │
│  │  │  /timer/start    - Initialize timer (🔒)              │  │   │
│  │  │  /timer/stats    - Get real-time stats (🔒)           │  │   │
│  │  │  /timer/settings - Update settings (🔒)               │  │   │
│  │  └────────────────────────────────────────────────────────┘  │   │
│  │                                                               │   │
│  │  ┌────────────────────────────────────────────────────────┐  │   │
│  │  │  /checkin        - Create daily check-in (🔒)         │  │   │
│  │  │  /checkin/today  - Get today's check-in (🔒)          │  │   │
│  │  │  /checkin/stats  - Get statistics (🔒)                │  │   │
│  │  └────────────────────────────────────────────────────────┘  │   │
│  │                                                               │   │
│  │  ┌────────────────────────────────────────────────────────┐  │   │
│  │  │  /craving        - Log craving event (🔒)             │  │   │
│  │  │  /craving/stats  - Get craving analytics (🔒)         │  │   │
│  │  │  /craving/:id    - Update craving log (🔒)            │  │   │
│  │  └────────────────────────────────────────────────────────┘  │   │
│  │                                                               │   │
│  │  🔒 = Requires JWT authentication                            │   │
│  └───────────────────────────────────┬───────────────────────────┘   │
│                                      │                               │
│  ┌───────────────────────────────────▼───────────────────────────┐   │
│  │                    Prisma ORM Client                          │   │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐       │   │
│  │  │prisma.user   │  │prisma.timer  │  │prisma.checkin│       │   │
│  │  │.findUnique() │  │.create()     │  │.findMany()   │       │   │
│  │  │.create()     │  │.update()     │  │.aggregate()  │       │   │
│  │  └──────────────┘  └──────────────┘  └──────────────┘       │   │
│  └───────────────────────────────────┬───────────────────────────┘   │
└──────────────────────────────────────┼───────────────────────────────┘
                                       │ SQL Queries
                                       │
                                       ▼
┌─────────────────────────────────────────────────────────────────────┐
│              SUPABASE (Database + Auth + Hosting)                    │
│                   https://tdrajarceizbixqudwyn.supabase.co           │
│                                                                       │
│  ┌─────────────────────────────────────────────────────────────┐   │
│  │                   Authentication Service                     │   │
│  │  ┌────────────────┐  ┌────────────────┐  ┌──────────────┐  │   │
│  │  │ Google OAuth   │  │  Apple OAuth   │  │  JWT Tokens  │  │   │
│  │  │  - Client ID   │  │  - Service ID  │  │  - Generate  │  │   │
│  │  │  - Redirect    │  │  - Key File    │  │  - Verify    │  │   │
│  │  └────────────────┘  └────────────────┘  └──────────────┘  │   │
│  │                                                               │   │
│  │  ┌────────────────────────────────────────────────────────┐  │   │
│  │  │              auth.users (managed by Supabase)          │  │   │
│  │  │  - id (UUID)                                           │  │   │
│  │  │  - email                                               │  │   │
│  │  │  - encrypted_password                                  │  │   │
│  │  │  - created_at, updated_at                              │  │   │
│  │  └────────────────────────────────────────────────────────┘  │   │
│  └─────────────────────────────────────────────────────────────┘   │
│                                                                       │
│  ┌─────────────────────────────────────────────────────────────┐   │
│  │              PostgreSQL Database (public schema)             │   │
│  │                                                               │   │
│  │  ┌────────────────────────────────────────────────────────┐  │   │
│  │  │  users                                                 │  │   │
│  │  │  ├─ id (UUID) → links to auth.users.id                │  │   │
│  │  │  ├─ email (unique)                                     │  │   │
│  │  │  ├─ created_at, updated_at                             │  │   │
│  │  └────────────────────────────────────────────────────────┘  │   │
│  │                                                               │   │
│  │  ┌────────────────────────────────────────────────────────┐  │   │
│  │  │  onboarding_data                                       │  │   │
│  │  │  ├─ id (UUID)                                          │  │   │
│  │  │  ├─ user_id → users.id (CASCADE DELETE)               │  │   │
│  │  │  ├─ name, age, age_started                            │  │   │
│  │  │  ├─ what_to_quit                                       │  │   │
│  │  │  ├─ why_started[] (array)                              │  │   │
│  │  │  ├─ running_from[] (array)                             │  │   │
│  │  │  ├─ values[] (array)                                   │  │   │
│  │  │  ├─ craving_triggers[] (array)                         │  │   │
│  │  │  ├─ has_signed_commitment (boolean)                    │  │   │
│  │  │  ├─ subscription_purchased (boolean)                   │  │   │
│  │  │  ├─ quit_date (timestamp)                              │  │   │
│  │  └────────────────────────────────────────────────────────┘  │   │
│  │                                                               │   │
│  │  ┌────────────────────────────────────────────────────────┐  │   │
│  │  │  smokeless_timers                                      │  │   │
│  │  │  ├─ id (UUID)                                          │  │   │
│  │  │  ├─ user_id → users.id (CASCADE DELETE)               │  │   │
│  │  │  ├─ quit_date (timestamp)                              │  │   │
│  │  │  ├─ timer_started (timestamp)                          │  │   │
│  │  │  ├─ cigarettes_per_day (int)                           │  │   │
│  │  │  ├─ cost_per_pack (float)                              │  │   │
│  │  │  ├─ cigarettes_per_pack (int)                          │  │   │
│  │  │  ├─ time_smoke_free (seconds)                          │  │   │
│  │  │  ├─ cigarettes_avoided (int)                           │  │   │
│  │  │  ├─ money_saved (float)                                │  │   │
│  │  │  ├─ life_years_regained (float)                        │  │   │
│  │  └────────────────────────────────────────────────────────┘  │   │
│  │                                                               │   │
│  │  ┌────────────────────────────────────────────────────────┐  │   │
│  │  │  daily_check_ins                                       │  │   │
│  │  │  ├─ id (UUID)                                          │  │   │
│  │  │  ├─ user_id → users.id (CASCADE DELETE)               │  │   │
│  │  │  ├─ date (timestamp)                                   │  │   │
│  │  │  ├─ mood (string: great/good/okay/struggling)         │  │   │
│  │  │  ├─ cravings (int 0-10)                                │  │   │
│  │  │  ├─ activities[] (array)                               │  │   │
│  │  │  ├─ notes (text)                                       │  │   │
│  │  │  ├─ INDEX on (user_id, date)                          │  │   │
│  │  └────────────────────────────────────────────────────────┘  │   │
│  │                                                               │   │
│  │  ┌────────────────────────────────────────────────────────┐  │   │
│  │  │  craving_logs                                          │  │   │
│  │  │  ├─ id (UUID)                                          │  │   │
│  │  │  ├─ user_id → users.id (CASCADE DELETE)               │  │   │
│  │  │  ├─ timestamp (timestamp)                              │  │   │
│  │  │  ├─ intensity (int 1-10)                               │  │   │
│  │  │  ├─ trigger (string)                                   │  │   │
│  │  │  ├─ location (string)                                  │  │   │
│  │  │  ├─ emotion (string)                                   │  │   │
│  │  │  ├─ coping[] (array)                                   │  │   │
│  │  │  ├─ panic_flow_used (boolean)                          │  │   │
│  │  │  ├─ overcome (boolean)                                 │  │   │
│  │  │  ├─ notes (text)                                       │  │   │
│  │  │  ├─ INDEX on (user_id, timestamp)                     │  │   │
│  │  └────────────────────────────────────────────────────────┘  │   │
│  └─────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────┘
```

---

## Data Flow: User Signs In

```
1. User clicks "Sign in with Google" at E3-Login
   │
   ▼
2. AuthContext.signInWithGoogle()
   │
   ▼
3. Supabase OAuth redirect → Google login page
   │
   ▼
4. User authorizes → Google returns to Supabase
   │
   ▼
5. Supabase creates/updates auth.users record
   │
   ▼
6. Supabase generates JWT token
   │
   ▼
7. Token stored in AsyncStorage by Supabase client
   │
   ▼
8. E3-Login.syncOnboardingData()
   │
   ├─→ POST /user/onboarding [JWT in header]
   │   │
   │   ▼
   │   Backend verifies JWT with Supabase
   │   │
   │   ▼
   │   Prisma creates/updates onboarding_data record
   │
   └─→ POST /timer/start [JWT in header]
       │
       ▼
       Backend verifies JWT
       │
       ▼
       Prisma creates smokeless_timers record
   │
   ▼
9. goToPhase('COMPLETE')
   │
   ▼
10. User enters main app
    │
    ▼
11. React Query hooks auto-fetch data
    - useTimerStats() → GET /timer/stats
    - useProfile() → GET /user/profile
    - useTodayCheckIn() → GET /checkin/today
    │
    ▼
12. All data cached locally by React Query + AsyncStorage
```

---

## Authentication Flow

```
┌─────────────────┐
│  Mobile App     │
│  (Frontend)     │
└────────┬────────┘
         │
         │ 1. signInWithGoogle()
         ▼
┌─────────────────┐
│  Supabase Auth  │
│  OAuth Provider │
└────────┬────────┘
         │
         │ 2. Redirect to Google
         ▼
┌─────────────────┐
│  Google OAuth   │
│  Login Screen   │
└────────┬────────┘
         │
         │ 3. User authorizes
         ▼
┌─────────────────┐
│  Supabase Auth  │
│  Callback       │
└────────┬────────┘
         │
         │ 4. Generate JWT
         ▼
┌─────────────────┐
│  AsyncStorage   │
│  Token saved    │
└────────┬────────┘
         │
         │ 5. API calls with JWT
         ▼
┌─────────────────┐
│  Express API    │
│  Auth Middleware│
└────────┬────────┘
         │
         │ 6. Verify JWT
         ▼
┌─────────────────┐
│  Supabase Auth  │
│  getUser(token) │
└────────┬────────┘
         │
         │ 7. User verified
         ▼
┌─────────────────┐
│  Route Handler  │
│  Process Request│
└────────┬────────┘
         │
         │ 8. Database query
         ▼
┌─────────────────┐
│  PostgreSQL     │
│  Return data    │
└─────────────────┘
```

---

## React Query Caching Strategy

```
┌─────────────────────────────────────────────────────────┐
│              React Query Cache Lifecycle                │
│                                                          │
│  1. Component mounts                                     │
│     useTimerStats() called                               │
│            │                                             │
│            ▼                                             │
│  2. Check cache for queryKeys.timer.stats()             │
│     ├─ Found & fresh (< 5 min) → Return cached          │
│     └─ Not found or stale → Continue                    │
│            │                                             │
│            ▼                                             │
│  3. Make API request                                     │
│     GET /timer/stats [with JWT token]                   │
│            │                                             │
│            ▼                                             │
│  4. Store response in cache                              │
│     Key: queryKeys.timer.stats()                         │
│     Data: { stats: {...} }                               │
│     Timestamp: now                                       │
│            │                                             │
│            ▼                                             │
│  5. Persist to AsyncStorage                              │
│     Key: @react-query-cache                              │
│     Value: Serialized cache                              │
│            │                                             │
│            ▼                                             │
│  6. Component renders with data                          │
│                                                          │
│  7. Background refetch (after 60 seconds)                │
│     ├─ App in foreground → Refetch                      │
│     ├─ Network reconnects → Refetch                     │
│     └─ Manual invalidation → Refetch                    │
│                                                          │
│  8. On mutation (e.g., useStartTimer())                  │
│     ├─ Execute mutation                                  │
│     ├─ Invalidate related queries                        │
│     └─ Auto-refetch invalidated queries                 │
└─────────────────────────────────────────────────────────┘
```

---

## Key Technologies

### **Backend**
- **Express** - Web framework
- **TypeScript** - Type safety
- **Prisma** - ORM for database access
- **Supabase JS** - Auth client for JWT verification
- **CORS** - Cross-origin requests
- **dotenv** - Environment variables

### **Frontend**
- **React Native** - Mobile framework
- **Expo** - Development tooling
- **Supabase JS** - Auth client (OAuth)
- **TanStack React Query** - Data fetching & caching
- **AsyncStorage** - Local persistence
- **TypeScript** - Type safety

### **Infrastructure**
- **Supabase** - PostgreSQL database, auth, hosting
- **Prisma** - Schema management & migrations
- **JWT** - Stateless authentication

---

## Security Layers

```
Layer 1: HTTPS Transport
         All API calls encrypted in transit
         │
         ▼
Layer 2: JWT Authentication
         Token verified on every protected endpoint
         │
         ▼
Layer 3: Authorization
         userId extracted from JWT
         Users can only access their own data
         │
         ▼
Layer 4: Database Constraints
         Foreign keys ensure data integrity
         CASCADE DELETE prevents orphaned records
         │
         ▼
Layer 5: Input Validation
         Required fields checked
         Type validation via TypeScript
```

---

## Performance Optimizations

1. **React Query Caching**
   - 5-minute stale time
   - 10-minute garbage collection
   - AsyncStorage persistence

2. **Database Indexing**
   - `user_id` + `date` on daily_check_ins
   - `user_id` + `timestamp` on craving_logs

3. **Connection Pooling**
   - Supabase PgBouncer (port 6543)
   - Optimized for serverless

4. **Auto-calculated Stats**
   - Timer stats computed on-the-fly
   - Cached in React Query
   - Refetches every 60 seconds

---

**Architecture designed for scale, security, and offline-first mobile experience.**
