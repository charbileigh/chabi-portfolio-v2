ALTER TABLE public.navigator_study_tasks
  ADD COLUMN IF NOT EXISTS empty_searches integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS wrong_opens integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS rephrases integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS follow_ups integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS fallbacks integer NOT NULL DEFAULT 0;