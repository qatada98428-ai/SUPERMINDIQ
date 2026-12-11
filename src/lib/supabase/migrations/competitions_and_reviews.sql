-- =========================================================================
-- SUPER MIND | العقل الخارق — Announced Competitions, Registrations & Platform Reviews
-- Run this entire script inside Supabase Dashboard -> SQL Editor -> Run
-- =========================================================================

-- 1. Announced Competitions Table
CREATE TABLE IF NOT EXISTS public.announced_competitions (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  category TEXT NOT NULL DEFAULT 'حساب ذهني وسوروبان',
  mode TEXT NOT NULL DEFAULT 'أونلاين / حضوري',
  location TEXT,
  target_grades TEXT,
  event_date TEXT,
  registration_deadline TEXT,
  prizes TEXT,
  rules TEXT,
  registration_open BOOLEAN NOT NULL DEFAULT true,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_announced_competitions_active
  ON public.announced_competitions (is_active, registration_open, created_at DESC);

-- 2. Competition Registrations Table (supports both announced competitions and default tracks)
CREATE TABLE IF NOT EXISTS public.competition_registrations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  competition_id TEXT NOT NULL,
  user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  full_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  age INT,
  grade_level TEXT,
  student_level TEXT,
  governorate TEXT,
  country TEXT NOT NULL DEFAULT 'العراق',
  school_or_center TEXT,
  trainer_name TEXT,
  notes TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  registration_code TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.competition_registrations
  ADD COLUMN IF NOT EXISTS student_level TEXT;

CREATE INDEX IF NOT EXISTS idx_comp_reg_comp_id
  ON public.competition_registrations (competition_id, created_at DESC);

-- 3. Platform Reviews Table (pending admin approval before public display)
CREATE TABLE IF NOT EXISTS public.platform_reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  reviewer_name TEXT NOT NULL,
  reviewer_role TEXT NOT NULL DEFAULT 'طالب' CHECK (reviewer_role IN ('طالب', 'ولي أمر', 'مدرب', 'مؤسسة تعليمية', 'زائر')),
  governorate TEXT,
  rating SMALLINT NOT NULL CHECK (rating >= 1 AND rating <= 5),
  quick_tags TEXT[] NOT NULL DEFAULT '{}',
  comment TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'hidden')),
  is_featured BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Ensure check constraint includes 'pending' if table already existed
DO $$
BEGIN
  ALTER TABLE public.platform_reviews DROP CONSTRAINT IF EXISTS platform_reviews_status_check;
  ALTER TABLE public.platform_reviews
    ADD CONSTRAINT platform_reviews_status_check CHECK (status IN ('pending', 'approved', 'hidden'));
EXCEPTION WHEN undefined_table THEN NULL;
END $$;

CREATE INDEX IF NOT EXISTS idx_platform_reviews_status_created
  ON public.platform_reviews (status, created_at DESC);

-- 4. Grant Data API access cleanly alongside RLS
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT ON public.announced_competitions TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.announced_competitions TO authenticated;
GRANT SELECT, INSERT ON public.competition_registrations TO anon, authenticated;
GRANT UPDATE, DELETE ON public.competition_registrations TO authenticated;
GRANT SELECT, INSERT ON public.platform_reviews TO anon, authenticated;
GRANT UPDATE, DELETE ON public.platform_reviews TO authenticated;

-- 5. Enable Row Level Security
ALTER TABLE public.announced_competitions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.competition_registrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.platform_reviews ENABLE ROW LEVEL SECURITY;

-- 6. RLS Policies: announced_competitions
DROP POLICY IF EXISTS "announced_competitions_select_public" ON public.announced_competitions;
CREATE POLICY "announced_competitions_select_public"
  ON public.announced_competitions FOR SELECT
  TO anon, authenticated
  USING (is_active = true OR public.is_admin());

DROP POLICY IF EXISTS "announced_competitions_admin_all" ON public.announced_competitions;
CREATE POLICY "announced_competitions_admin_all"
  ON public.announced_competitions FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- 7. RLS Policies: competition_registrations
DROP POLICY IF EXISTS "comp_reg_public_insert" ON public.competition_registrations;
CREATE POLICY "comp_reg_public_insert"
  ON public.competition_registrations FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

DROP POLICY IF EXISTS "comp_reg_select_admin_or_own" ON public.competition_registrations;
CREATE POLICY "comp_reg_select_admin_or_own"
  ON public.competition_registrations FOR SELECT
  TO authenticated
  USING (public.is_admin() OR user_id = auth.uid());

DROP POLICY IF EXISTS "comp_reg_admin_update_delete" ON public.competition_registrations;
CREATE POLICY "comp_reg_admin_update_delete"
  ON public.competition_registrations FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "comp_reg_admin_delete" ON public.competition_registrations;
CREATE POLICY "comp_reg_admin_delete"
  ON public.competition_registrations FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- 8. RLS Policies: platform_reviews
DROP POLICY IF EXISTS "platform_reviews_public_select" ON public.platform_reviews;
CREATE POLICY "platform_reviews_public_select"
  ON public.platform_reviews FOR SELECT
  TO anon, authenticated
  USING (status = 'approved' OR public.is_admin());

DROP POLICY IF EXISTS "platform_reviews_public_insert" ON public.platform_reviews;
CREATE POLICY "platform_reviews_public_insert"
  ON public.platform_reviews FOR INSERT
  TO anon, authenticated
  WITH CHECK (rating >= 1 AND rating <= 5 AND status = 'pending');

DROP POLICY IF EXISTS "platform_reviews_admin_all" ON public.platform_reviews;
CREATE POLICY "platform_reviews_admin_all"
  ON public.platform_reviews FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "platform_reviews_admin_delete" ON public.platform_reviews;
CREATE POLICY "platform_reviews_admin_delete"
  ON public.platform_reviews FOR DELETE
  TO authenticated
  USING (public.is_admin());
