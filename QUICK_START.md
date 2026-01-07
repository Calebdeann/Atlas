# ⚡ Smokeless Quick Start Checklist

## 🚀 Get Running in 5 Minutes

### **Step 1: Get Database Password** (2 min)

1. Visit: https://supabase.com/dashboard/project/tdrajarceizbixqudwyn
2. Go to: **Settings** → **Database**
3. Find **Connection string** section
4. Copy the **URI** format string
5. Extract the password (between `:` and `@`)

### **Step 2: Update Backend .env** (1 min)

Open: `/Users/janisfleischmann/Repos/Smokeless/backend/.env`

Replace `[YOUR-PASSWORD]` with the password you just got:

```bash
DATABASE_URL="postgresql://postgres.tdrajarceizbixqudwyn:[YOUR-PASSWORD]@aws-0-us-east-1.pooler.supabase.com:6543/postgres?pgbouncer=true"
DIRECT_URL="postgresql://postgres.tdrajarceizbixqudwyn:[YOUR-PASSWORD]@aws-0-us-east-1.pooler.supabase.com:5432/postgres"
```

### **Step 3: Setup Database** (1 min)

```bash
cd /Users/janisfleischmann/Repos/Smokeless/backend

# Generate Prisma client
npx prisma generate

# Create database tables
npx prisma db push
```

You should see:
```
✓ Your database is now in sync with your schema.
✓ Generated Prisma Client
```

### **Step 4: Start Backend Server** (30 sec)

```bash
npm run dev
```

You should see:
```
✅ Smokeless API server running on http://localhost:3005
📝 Environment: development
```

Test it: http://localhost:3005

### **Step 5: Start Frontend** (30 sec)

Open a **new terminal**:

```bash
cd /Users/janisfleischmann/Repos/Smokeless/frontend

npm start
```

Press `i` for iOS simulator or `a` for Android emulator

---

## ✅ Verify It's Working

### **Test 1: Backend Health Check**

Visit: http://localhost:3005

Should see:
```json
{
  "status": "ok",
  "timestamp": "2024-01-20T...",
  "service": "Smokeless API"
}
```

### **Test 2: App Loads**

- ✅ Onboarding screens load
- ✅ You can navigate through phases
- ✅ No crash errors in console

### **Test 3: Auth Works (Dev Mode)**

1. Complete onboarding through to **E3 (Login screen)**
2. Click **"DEV: Skip Login"** button
3. App should complete onboarding
4. Main app loads

---

## 🎯 What You Can Do Now

### **In the App:**
- ✅ Complete full onboarding flow
- ✅ Sign in with Google/Apple (requires OAuth setup)
- ✅ Use DEV skip button for testing
- ✅ View smokeless timer
- ✅ Access main app features

### **API Endpoints Available:**
```bash
# Auth
POST http://localhost:3005/auth/signup
POST http://localhost:3005/auth/login

# User (requires auth token)
GET  http://localhost:3005/user/profile
GET  http://localhost:3005/user/onboarding
POST http://localhost:3005/user/onboarding

# Timer (requires auth token)
POST http://localhost:3005/timer/start
GET  http://localhost:3005/timer/stats
PUT  http://localhost:3005/timer/settings

# Check-ins (requires auth token)
POST http://localhost:3005/checkin
GET  http://localhost:3005/checkin
GET  http://localhost:3005/checkin/today
GET  http://localhost:3005/checkin/stats

# Cravings (requires auth token)
POST http://localhost:3005/craving
GET  http://localhost:3005/craving
GET  http://localhost:3005/craving/stats
PATCH http://localhost:3005/craving/:id
```

---

## 🔍 Check Database Tables

```bash
cd backend
npx prisma studio
```

Opens GUI at: http://localhost:5555

You should see 5 tables:
- ✅ users
- ✅ onboarding_data
- ✅ smokeless_timers
- ✅ daily_check_ins
- ✅ craving_logs

---

## 🐛 Troubleshooting

### **"Prisma Client not generated"**
```bash
cd backend
npx prisma generate
```

### **"Database connection failed"**
Check you replaced `[YOUR-PASSWORD]` correctly in `.env`

### **"Port 3005 already in use"**
```bash
lsof -i :3005
kill -9 <PID>
```

### **"Module not found" errors**
```bash
# Backend
cd backend && npm install

# Frontend
cd frontend && npm install
```

### **OAuth not working**
- Use "DEV: Skip Login" for testing
- OAuth setup is optional for development

---

## 📱 Production OAuth Setup (Optional)

### **For Google Sign-In:**

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create OAuth 2.0 credentials
3. Add redirect URI: `https://tdrajarceizbixqudwyn.supabase.co/auth/v1/callback`
4. Go to Supabase Dashboard → Authentication → Providers → Google
5. Enter Client ID and Client Secret

### **For Apple Sign-In:**

1. Go to [Apple Developer](https://developer.apple.com/)
2. Create Sign in with Apple identifier
3. Add return URL: `https://tdrajarceizbixqudwyn.supabase.co/auth/v1/callback`
4. Go to Supabase Dashboard → Authentication → Providers → Apple
5. Enter Service ID and Key

---

## 🎨 Development Workflow

### **Making Backend Changes:**

1. Edit files in `/backend/src/`
2. Server auto-reloads (via tsx watch)
3. No restart needed

### **Making Frontend Changes:**

1. Edit files in `/frontend/`
2. Press `r` in Expo terminal to reload app
3. Changes hot reload automatically

### **Database Schema Changes:**

1. Edit `backend/prisma/schema.prisma`
2. Run: `npx prisma generate && npx prisma db push`
3. Restart backend server

---

## 📚 Key Files

**Backend:**
- `backend/src/index.ts` - Server entry point
- `backend/src/routes/` - All API endpoints
- `backend/prisma/schema.prisma` - Database schema

**Frontend:**
- `frontend/lib/api.ts` - API functions
- `frontend/contexts/AuthContext.tsx` - Auth state
- `frontend/hooks/` - React Query hooks
- `frontend/components/onboarding/phases/E3-Login.tsx` - OAuth login

**Config:**
- `backend/.env` - Backend environment variables
- `frontend/.env` - Frontend environment variables

---

## 🎯 Next Steps

1. ✅ **Get database password** and complete Step 1-3 above
2. ✅ **Start both servers** (backend + frontend)
3. ✅ **Test the app** using DEV: Skip Login
4. 🔜 **Setup OAuth** for production (optional)
5. 🔜 **Build main app features** using the API hooks

---

## 💡 Pro Tips

- Use **Prisma Studio** (`npx prisma studio`) to view database visually
- Check backend logs for API errors
- Use React Native Debugger for frontend debugging
- All onboarding data auto-syncs on login at E3
- React Query caches everything automatically

---

## ✅ Success!

When you see all this, you're good to go:

```
Terminal 1 (Backend):
✅ Smokeless API server running on http://localhost:3005
📝 Environment: development

Terminal 2 (Frontend):
Metro waiting on exp://192.168.1.x:8081
› Press i │ open iOS simulator
› Press a │ open Android emulator

Browser:
http://localhost:3005 → {"status":"ok"...}

Prisma Studio:
http://localhost:5555 → 5 tables visible
```

---

**🎉 You're all set! Start building awesome features!**

---

Questions? Check:
- `SETUP.md` - Full setup guide
- `IMPLEMENTATION_SUMMARY.md` - Complete implementation details
- Inline code comments
