CREATE TABLE public.navigator_study_invites (
  code text PRIMARY KEY CHECK (char_length(code) BETWEEN 12 AND 40),
  participant text NOT NULL UNIQUE CHECK (char_length(participant) <= 10),
  plan_index integer NOT NULL CHECK (plan_index BETWEEN 0 AND 20),
  familiar boolean,
  started_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.navigator_study_tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  participant text NOT NULL REFERENCES public.navigator_study_invites(participant),
  approach text NOT NULL CHECK (approach IN ('manual', 'rules', 'ai')),
  task_id text NOT NULL CHECK (char_length(task_id) <= 10),
  position integer NOT NULL CHECK (position BETWEEN 1 AND 30),
  success boolean NOT NULL,
  gave_up boolean NOT NULL DEFAULT false,
  elapsed_ms integer NOT NULL CHECK (elapsed_ms BETWEEN 0 AND 1800000),
  clicks integer NOT NULL CHECK (clicks BETWEEN 0 AND 1000),
  queries integer NOT NULL CHECK (queries BETWEEN 0 AND 200),
  corrections integer NOT NULL CHECK (corrections BETWEEN 0 AND 200),
  model_calls integer NOT NULL DEFAULT 0 CHECK (model_calls BETWEEN 0 AND 400),
  UNIQUE (participant, task_id)
);

CREATE TABLE public.navigator_study_feedback (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  participant text NOT NULL REFERENCES public.navigator_study_invites(participant),
  approach text NOT NULL CHECK (approach IN ('manual', 'rules', 'ai')),
  rating integer NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment text CHECK (char_length(comment) <= 300),
  UNIQUE (participant, approach)
);

GRANT SELECT, UPDATE ON public.navigator_study_invites TO service_role;
GRANT SELECT, INSERT ON public.navigator_study_tasks TO service_role;
GRANT SELECT, INSERT ON public.navigator_study_feedback TO service_role;

ALTER TABLE public.navigator_study_invites ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.navigator_study_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.navigator_study_feedback ENABLE ROW LEVEL SECURITY;
-- No policies on purpose: browser roles have no access. Server code writes only after checking an invitation code.

-- Starting rows: five participant invitations and one pilot. Codes are generated here so they never appear in source control.
INSERT INTO public.navigator_study_invites (code, participant, plan_index)
SELECT replace(gen_random_uuid()::text, '-', ''), CASE WHEN n = 6 THEN 'PILOT' ELSE 'P' || n END, n - 1
FROM generate_series(1, 6) AS n;