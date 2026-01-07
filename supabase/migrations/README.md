# Supabase Migrations

## Migration Files

### 1. `create_profile_pictures_bucket.sql`
Sets up the profile picture storage bucket with RLS policies.

### 2. `20241125_enable_rls_all_tables.sql` (NEW)
**Comprehensive Row Level Security for ALL database tables.**

## How to Apply Migrations

1. Go to your Supabase Dashboard
2. Navigate to **SQL Editor**
3. Copy and paste the contents of each migration file
4. Click **Run**

**Important:** Run migrations in order (profile pictures first, then RLS).

---

## RLS Migration Details

### What It Does

The `20241125_enable_rls_all_tables.sql` migration:

1. **Enables RLS** on all 14 tables
2. **Forces RLS** even for table owners (defense in depth)
3. **Drops existing policies** to start fresh
4. **Creates 50+ policies** with strict access control
5. **Revokes anon access** to all tables
6. **Grants authenticated access** with appropriate permissions

### Security Model

| Table | SELECT | INSERT | UPDATE | DELETE |
|-------|--------|--------|--------|--------|
| `users` | Own + community view | Own | Own | Own |
| `onboarding_data` | Own only | Own | Own | Own |
| `smokeless_timers` | Own only | Own | Own | Own |
| `relapses` | Own (via timer) | Own | Own | Own |
| `daily_check_ins` | Own only | Own | Own | Own |
| `craving_logs` | Own only | Own | Own | Own |
| `modules` | All authenticated | - | - | - |
| `lessons` | All authenticated | - | - | - |
| `user_lesson_progress` | Own only | Own | Own | Own |
| `therapist_messages` | Own only | Own | Own | Own |
| `posts` | All authenticated | Own | Own | Own |
| `replies` | All authenticated | Own | Own | Own |
| `post_likes` | All authenticated | Own | - | Own |
| `reply_likes` | All authenticated | Own | - | Own |

### Before Running

**Verify your column names!** This migration uses camelCase columns (`"userId"`, `"timerId"`, etc.) based on your Prisma schema.

Run this query to check your actual column names:
```sql
SELECT column_name
FROM information_schema.columns
WHERE table_name = 'onboarding_data';
```

If your columns are snake_case (`user_id`), find and replace:
- `"userId"` → `user_id`
- `"timerId"` → `timer_id`
- `"postId"` → `post_id`
- `"replyId"` → `reply_id`
- `"lessonId"` → `lesson_id`
- `"moduleId"` → `module_id`

### After Running

Verify RLS is enabled:
```sql
SELECT tablename, rowsecurity
FROM pg_tables
WHERE schemaname = 'public';
```

List all policies:
```sql
SELECT tablename, policyname, cmd
FROM pg_policies
WHERE schemaname = 'public'
ORDER BY tablename;
```

### Important Notes

1. **Service Role Bypass**: Your backend's `service_role` key bypasses RLS. This is fine if all DB access goes through your authenticated API.

2. **Direct Client Access**: If your mobile app accesses Supabase directly (using anon key + user JWT), RLS will be enforced automatically.

3. **Column-Level Security**: RLS is row-level only. Your backend should only SELECT needed columns when fetching other users' data (e.g., only `username` and `profilePictureUrl` for community features).

---

## Troubleshooting

### "permission denied for table X"
- Check if RLS policies exist for that table/operation
- Verify the user has a valid JWT with the correct `sub` (user ID)

### "column X does not exist"
- Your database might use different column naming (camelCase vs snake_case)
- Check actual column names with `information_schema.columns`

### Backend queries failing after RLS
- Your backend likely uses `service_role` which bypasses RLS
- This is expected behavior - the backend handles authorization in code
- RLS protects against direct Supabase client access
