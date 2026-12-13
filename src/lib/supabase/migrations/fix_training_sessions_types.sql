-- =========================================================================
-- SUPER MIND | العقل الخارق — Expand training_sessions.session_type constraint
-- Run inside Supabase Dashboard -> SQL Editor -> Run
-- =========================================================================

DO $$
BEGIN
  ALTER TABLE public.training_sessions DROP CONSTRAINT IF EXISTS training_sessions_session_type_check;
  ALTER TABLE public.training_sessions
    ADD CONSTRAINT training_sessions_session_type_check
    CHECK (
      session_type IN (
        'flash_anzan',
        'abacus',
        'multiplication',
        'quiz',
        'teams_battle',
        'chess',
        'rubiks',
        'sudoku',
        'memory_focus',
        'brain_games',
        'kids_coding'
      )
    );
END $$;
