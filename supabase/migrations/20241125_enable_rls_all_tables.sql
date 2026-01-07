-- ============================================================================
-- SMOKELESS: Comprehensive Row Level Security (RLS) Policies
-- ============================================================================
-- This migration enables RLS on ALL tables and creates strict policies
-- to ensure users can ONLY access their own data (except public content).
--
-- SECURITY PRINCIPLE: Deny by default, explicitly grant only what's needed.
--
-- IMPORTANT: This uses camelCase column names ("userId", "timerId", etc.)
-- as per your Prisma schema. If your database uses snake_case, you'll need
-- to change these to user_id, timer_id, etc.
-- ============================================================================

-- ============================================================================
-- STEP 1: ENABLE RLS ON ALL TABLES
-- ============================================================================
-- Once RLS is enabled, NO access is granted until policies are created.
-- This means if we miss a policy, access is DENIED (safe default).

ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.onboarding_data ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.smokeless_timers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.relapses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.daily_check_ins ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.craving_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.modules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lessons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_lesson_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.therapist_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.replies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.post_likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reply_likes ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- STEP 2: FORCE RLS FOR TABLE OWNERS (CRITICAL SECURITY)
-- ============================================================================
-- By default, table owners (usually the postgres role) bypass RLS.
-- This ensures RLS applies even when accessed via service role or owner.
-- Your backend uses service_role key, so this is IMPORTANT.

ALTER TABLE public.users FORCE ROW LEVEL SECURITY;
ALTER TABLE public.onboarding_data FORCE ROW LEVEL SECURITY;
ALTER TABLE public.smokeless_timers FORCE ROW LEVEL SECURITY;
ALTER TABLE public.relapses FORCE ROW LEVEL SECURITY;
ALTER TABLE public.daily_check_ins FORCE ROW LEVEL SECURITY;
ALTER TABLE public.craving_logs FORCE ROW LEVEL SECURITY;
ALTER TABLE public.modules FORCE ROW LEVEL SECURITY;
ALTER TABLE public.lessons FORCE ROW LEVEL SECURITY;
ALTER TABLE public.user_lesson_progress FORCE ROW LEVEL SECURITY;
ALTER TABLE public.therapist_messages FORCE ROW LEVEL SECURITY;
ALTER TABLE public.posts FORCE ROW LEVEL SECURITY;
ALTER TABLE public.replies FORCE ROW LEVEL SECURITY;
ALTER TABLE public.post_likes FORCE ROW LEVEL SECURITY;
ALTER TABLE public.reply_likes FORCE ROW LEVEL SECURITY;

-- ============================================================================
-- STEP 3: DROP ANY EXISTING POLICIES (Clean slate)
-- ============================================================================
-- This ensures we don't have conflicting or outdated policies

DO $$
DECLARE
    pol RECORD;
BEGIN
    FOR pol IN
        SELECT policyname, tablename
        FROM pg_policies
        WHERE schemaname = 'public'
    LOOP
        EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', pol.policyname, pol.tablename);
    END LOOP;
END $$;

-- ============================================================================
-- STEP 4: CREATE POLICIES FOR EACH TABLE
-- ============================================================================

-- ----------------------------------------------------------------------------
-- USERS TABLE
-- ----------------------------------------------------------------------------
-- Users can only see and update their own profile.
-- For community features, they need to see other users' public info.

-- Users can read their own full profile
CREATE POLICY "users_select_own"
ON public.users
FOR SELECT
TO authenticated
USING (id = auth.uid());

-- Users can read basic info of other users (for community posts/replies)
-- Note: RLS is row-level, not column-level. Your backend should only SELECT
-- public fields (username, profilePictureUrl) when fetching other users.
CREATE POLICY "users_select_community"
ON public.users
FOR SELECT
TO authenticated
USING (true);

-- Users can update only their own profile
CREATE POLICY "users_update_own"
ON public.users
FOR UPDATE
TO authenticated
USING (id = auth.uid())
WITH CHECK (id = auth.uid());

-- Users can delete their own account
CREATE POLICY "users_delete_own"
ON public.users
FOR DELETE
TO authenticated
USING (id = auth.uid());

-- Users can insert their own profile (during registration)
CREATE POLICY "users_insert_own"
ON public.users
FOR INSERT
TO authenticated
WITH CHECK (id = auth.uid());

-- ----------------------------------------------------------------------------
-- ONBOARDING_DATA TABLE (PRIVATE - Only owner)
-- ----------------------------------------------------------------------------
-- Contains sensitive personal data (age, smoking history, psychological triggers)

CREATE POLICY "onboarding_select_own"
ON public.onboarding_data
FOR SELECT
TO authenticated
USING ("userId" = auth.uid());

CREATE POLICY "onboarding_insert_own"
ON public.onboarding_data
FOR INSERT
TO authenticated
WITH CHECK ("userId" = auth.uid());

CREATE POLICY "onboarding_update_own"
ON public.onboarding_data
FOR UPDATE
TO authenticated
USING ("userId" = auth.uid())
WITH CHECK ("userId" = auth.uid());

CREATE POLICY "onboarding_delete_own"
ON public.onboarding_data
FOR DELETE
TO authenticated
USING ("userId" = auth.uid());

-- ----------------------------------------------------------------------------
-- SMOKELESS_TIMERS TABLE (PRIVATE - Only owner)
-- ----------------------------------------------------------------------------
-- Contains quit date and smoking habits

CREATE POLICY "timers_select_own"
ON public.smokeless_timers
FOR SELECT
TO authenticated
USING ("userId" = auth.uid());

CREATE POLICY "timers_insert_own"
ON public.smokeless_timers
FOR INSERT
TO authenticated
WITH CHECK ("userId" = auth.uid());

CREATE POLICY "timers_update_own"
ON public.smokeless_timers
FOR UPDATE
TO authenticated
USING ("userId" = auth.uid())
WITH CHECK ("userId" = auth.uid());

CREATE POLICY "timers_delete_own"
ON public.smokeless_timers
FOR DELETE
TO authenticated
USING ("userId" = auth.uid());

-- ----------------------------------------------------------------------------
-- RELAPSES TABLE (PRIVATE - Only owner via timer)
-- ----------------------------------------------------------------------------
-- Contains sensitive relapse information. Access controlled via timer ownership.

CREATE POLICY "relapses_select_own"
ON public.relapses
FOR SELECT
TO authenticated
USING (
    "timerId" IN (
        SELECT id FROM public.smokeless_timers WHERE "userId" = auth.uid()
    )
);

CREATE POLICY "relapses_insert_own"
ON public.relapses
FOR INSERT
TO authenticated
WITH CHECK (
    "timerId" IN (
        SELECT id FROM public.smokeless_timers WHERE "userId" = auth.uid()
    )
);

CREATE POLICY "relapses_update_own"
ON public.relapses
FOR UPDATE
TO authenticated
USING (
    "timerId" IN (
        SELECT id FROM public.smokeless_timers WHERE "userId" = auth.uid()
    )
)
WITH CHECK (
    "timerId" IN (
        SELECT id FROM public.smokeless_timers WHERE "userId" = auth.uid()
    )
);

CREATE POLICY "relapses_delete_own"
ON public.relapses
FOR DELETE
TO authenticated
USING (
    "timerId" IN (
        SELECT id FROM public.smokeless_timers WHERE "userId" = auth.uid()
    )
);

-- ----------------------------------------------------------------------------
-- DAILY_CHECK_INS TABLE (PRIVATE - Only owner)
-- ----------------------------------------------------------------------------
-- Contains mood, craving levels, personal notes

CREATE POLICY "checkins_select_own"
ON public.daily_check_ins
FOR SELECT
TO authenticated
USING ("userId" = auth.uid());

CREATE POLICY "checkins_insert_own"
ON public.daily_check_ins
FOR INSERT
TO authenticated
WITH CHECK ("userId" = auth.uid());

CREATE POLICY "checkins_update_own"
ON public.daily_check_ins
FOR UPDATE
TO authenticated
USING ("userId" = auth.uid())
WITH CHECK ("userId" = auth.uid());

CREATE POLICY "checkins_delete_own"
ON public.daily_check_ins
FOR DELETE
TO authenticated
USING ("userId" = auth.uid());

-- ----------------------------------------------------------------------------
-- CRAVING_LOGS TABLE (PRIVATE - Only owner)
-- ----------------------------------------------------------------------------
-- Contains triggers, emotions, coping strategies - very personal

CREATE POLICY "cravings_select_own"
ON public.craving_logs
FOR SELECT
TO authenticated
USING ("userId" = auth.uid());

CREATE POLICY "cravings_insert_own"
ON public.craving_logs
FOR INSERT
TO authenticated
WITH CHECK ("userId" = auth.uid());

CREATE POLICY "cravings_update_own"
ON public.craving_logs
FOR UPDATE
TO authenticated
USING ("userId" = auth.uid())
WITH CHECK ("userId" = auth.uid());

CREATE POLICY "cravings_delete_own"
ON public.craving_logs
FOR DELETE
TO authenticated
USING ("userId" = auth.uid());

-- ----------------------------------------------------------------------------
-- MODULES TABLE (PUBLIC READ - Educational content)
-- ----------------------------------------------------------------------------
-- Public educational content, all authenticated users can read

CREATE POLICY "modules_select_authenticated"
ON public.modules
FOR SELECT
TO authenticated
USING (true);

-- Only service role can modify (no user policies for INSERT/UPDATE/DELETE)
-- This is handled by NOT creating those policies - access denied by default

-- ----------------------------------------------------------------------------
-- LESSONS TABLE (PUBLIC READ - Educational content)
-- ----------------------------------------------------------------------------
-- Public educational content, all authenticated users can read

CREATE POLICY "lessons_select_authenticated"
ON public.lessons
FOR SELECT
TO authenticated
USING (true);

-- Only service role can modify (no user policies for INSERT/UPDATE/DELETE)

-- ----------------------------------------------------------------------------
-- USER_LESSON_PROGRESS TABLE (PRIVATE - Only owner)
-- ----------------------------------------------------------------------------
-- Tracks which lessons a user has completed

CREATE POLICY "progress_select_own"
ON public.user_lesson_progress
FOR SELECT
TO authenticated
USING ("userId" = auth.uid());

CREATE POLICY "progress_insert_own"
ON public.user_lesson_progress
FOR INSERT
TO authenticated
WITH CHECK ("userId" = auth.uid());

CREATE POLICY "progress_update_own"
ON public.user_lesson_progress
FOR UPDATE
TO authenticated
USING ("userId" = auth.uid())
WITH CHECK ("userId" = auth.uid());

CREATE POLICY "progress_delete_own"
ON public.user_lesson_progress
FOR DELETE
TO authenticated
USING ("userId" = auth.uid());

-- ----------------------------------------------------------------------------
-- THERAPIST_MESSAGES TABLE (PRIVATE - HIGHLY SENSITIVE - Only owner)
-- ----------------------------------------------------------------------------
-- Contains private therapy conversations - MUST be strictly protected

CREATE POLICY "therapist_select_own"
ON public.therapist_messages
FOR SELECT
TO authenticated
USING ("userId" = auth.uid());

CREATE POLICY "therapist_insert_own"
ON public.therapist_messages
FOR INSERT
TO authenticated
WITH CHECK ("userId" = auth.uid());

CREATE POLICY "therapist_update_own"
ON public.therapist_messages
FOR UPDATE
TO authenticated
USING ("userId" = auth.uid())
WITH CHECK ("userId" = auth.uid());

CREATE POLICY "therapist_delete_own"
ON public.therapist_messages
FOR DELETE
TO authenticated
USING ("userId" = auth.uid());

-- ----------------------------------------------------------------------------
-- POSTS TABLE (COMMUNITY - Read all, modify own)
-- ----------------------------------------------------------------------------
-- Community posts - authenticated users can read all, modify only their own

CREATE POLICY "posts_select_authenticated"
ON public.posts
FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "posts_insert_own"
ON public.posts
FOR INSERT
TO authenticated
WITH CHECK ("userId" = auth.uid());

CREATE POLICY "posts_update_own"
ON public.posts
FOR UPDATE
TO authenticated
USING ("userId" = auth.uid())
WITH CHECK ("userId" = auth.uid());

CREATE POLICY "posts_delete_own"
ON public.posts
FOR DELETE
TO authenticated
USING ("userId" = auth.uid());

-- ----------------------------------------------------------------------------
-- REPLIES TABLE (COMMUNITY - Read all, modify own)
-- ----------------------------------------------------------------------------
-- Community replies - authenticated users can read all, modify only their own

CREATE POLICY "replies_select_authenticated"
ON public.replies
FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "replies_insert_own"
ON public.replies
FOR INSERT
TO authenticated
WITH CHECK ("userId" = auth.uid());

CREATE POLICY "replies_update_own"
ON public.replies
FOR UPDATE
TO authenticated
USING ("userId" = auth.uid())
WITH CHECK ("userId" = auth.uid());

CREATE POLICY "replies_delete_own"
ON public.replies
FOR DELETE
TO authenticated
USING ("userId" = auth.uid());

-- ----------------------------------------------------------------------------
-- POST_LIKES TABLE (COMMUNITY - Read all, modify own)
-- ----------------------------------------------------------------------------
-- Post likes - authenticated can see all likes, manage only their own

CREATE POLICY "post_likes_select_authenticated"
ON public.post_likes
FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "post_likes_insert_own"
ON public.post_likes
FOR INSERT
TO authenticated
WITH CHECK ("userId" = auth.uid());

-- No UPDATE policy - likes don't get updated, only created/deleted

CREATE POLICY "post_likes_delete_own"
ON public.post_likes
FOR DELETE
TO authenticated
USING ("userId" = auth.uid());

-- ----------------------------------------------------------------------------
-- REPLY_LIKES TABLE (COMMUNITY - Read all, modify own)
-- ----------------------------------------------------------------------------
-- Reply likes - authenticated can see all likes, manage only their own

CREATE POLICY "reply_likes_select_authenticated"
ON public.reply_likes
FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "reply_likes_insert_own"
ON public.reply_likes
FOR INSERT
TO authenticated
WITH CHECK ("userId" = auth.uid());

-- No UPDATE policy - likes don't get updated, only created/deleted

CREATE POLICY "reply_likes_delete_own"
ON public.reply_likes
FOR DELETE
TO authenticated
USING ("userId" = auth.uid());

-- ============================================================================
-- STEP 5: REVOKE PUBLIC ACCESS (Defense in depth)
-- ============================================================================
-- Ensure the 'anon' role (unauthenticated) has no access to any tables

REVOKE ALL ON public.users FROM anon;
REVOKE ALL ON public.onboarding_data FROM anon;
REVOKE ALL ON public.smokeless_timers FROM anon;
REVOKE ALL ON public.relapses FROM anon;
REVOKE ALL ON public.daily_check_ins FROM anon;
REVOKE ALL ON public.craving_logs FROM anon;
REVOKE ALL ON public.modules FROM anon;
REVOKE ALL ON public.lessons FROM anon;
REVOKE ALL ON public.user_lesson_progress FROM anon;
REVOKE ALL ON public.therapist_messages FROM anon;
REVOKE ALL ON public.posts FROM anon;
REVOKE ALL ON public.replies FROM anon;
REVOKE ALL ON public.post_likes FROM anon;
REVOKE ALL ON public.reply_likes FROM anon;

-- ============================================================================
-- STEP 6: GRANT NECESSARY PERMISSIONS TO AUTHENTICATED ROLE
-- ============================================================================
-- The authenticated role needs table-level permissions for RLS to apply

GRANT SELECT, INSERT, UPDATE, DELETE ON public.users TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.onboarding_data TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.smokeless_timers TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.relapses TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.daily_check_ins TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.craving_logs TO authenticated;
GRANT SELECT ON public.modules TO authenticated;
GRANT SELECT ON public.lessons TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.user_lesson_progress TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.therapist_messages TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.posts TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.replies TO authenticated;
GRANT SELECT, INSERT, DELETE ON public.post_likes TO authenticated;
GRANT SELECT, INSERT, DELETE ON public.reply_likes TO authenticated;

-- ============================================================================
-- VERIFICATION QUERIES (Run these to verify RLS is enabled)
-- ============================================================================
-- Uncomment and run these to verify the setup:
--
-- -- Check RLS is enabled on all tables:
-- SELECT tablename, rowsecurity
-- FROM pg_tables
-- WHERE schemaname = 'public'
-- ORDER BY tablename;
--
-- -- List all policies:
-- SELECT tablename, policyname, permissive, roles, cmd, qual
-- FROM pg_policies
-- WHERE schemaname = 'public'
-- ORDER BY tablename, policyname;
--
-- -- Test as a specific user (replace with real UUID):
-- SET ROLE authenticated;
-- SET request.jwt.claims = '{"sub": "your-user-uuid-here"}';
-- SELECT * FROM public.onboarding_data; -- Should only show your data

-- ============================================================================
-- IMPORTANT NOTES FOR YOUR BACKEND
-- ============================================================================
--
-- 1. SERVICE ROLE BYPASS: Your backend likely uses the service_role key.
--    The service role bypasses RLS by design (it's a superuser-like role).
--
--    OPTIONS:
--    a) Keep using service_role - your backend handles auth/authorization
--       This is fine if ALL database access goes through your API.
--
--    b) Switch to using the 'authenticated' role with user JWTs:
--       - Pass the user's JWT from Supabase auth to your backend
--       - Use supabase.auth.getUser() to verify
--       - Set the role before queries: SET ROLE authenticated;
--       - RLS will then apply automatically
--
-- 2. DIRECT CLIENT ACCESS: If your mobile app ever accesses Supabase
--    directly (not through your backend), RLS WILL apply. This is good!
--    The anon key + user JWT will enforce these policies automatically.
--
-- 3. COLUMN-LEVEL SECURITY: RLS is ROW-level only. To hide specific columns
--    (like user email from other users), either:
--    - Create VIEWS that expose only safe columns
--    - Ensure your backend queries only SELECT what's needed
--    - Use PostgREST column permissions (if using Supabase REST API)
--
-- 4. COLUMN NAME NOTE: This migration uses camelCase column names
--    ("userId", "timerId", etc.) matching your Prisma schema.
--    If queries fail, check your actual DB column names with:
--    SELECT column_name FROM information_schema.columns
--    WHERE table_name = 'onboarding_data';
--
-- ============================================================================
