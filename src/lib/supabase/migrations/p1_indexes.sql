-- Performance & Scalability Indexes (P1 Audit Recommendation)
-- Safe to run multiple times (idempotent IF NOT EXISTS).

CREATE INDEX IF NOT EXISTS idx_admin_audit_logs_target_action_created
  ON public.admin_audit_logs (target_type, action, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_admin_audit_logs_target_id
  ON public.admin_audit_logs (target_id)
  WHERE target_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_training_sessions_assignment_id
  ON public.training_sessions ((metadata->>'assignmentId'))
  WHERE (metadata->>'assignmentId') IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_trainer_applications_status_created
  ON public.trainer_applications (status, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_school_applications_status_created
  ON public.school_applications (status, created_at DESC);

DO $$
BEGIN
  IF to_regclass('public.competition_registrations') IS NOT NULL THEN
    CREATE INDEX IF NOT EXISTS idx_competition_registrations_user_id
      ON public.competition_registrations (user_id)
      WHERE user_id IS NOT NULL;
    CREATE INDEX IF NOT EXISTS idx_competition_registrations_comp_created
      ON public.competition_registrations (competition_id, created_at DESC);
  END IF;
END $$;
