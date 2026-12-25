CREATE TABLE public.navigator_audit_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  demo_run_id uuid NOT NULL,
  request_id text NOT NULL CHECK (char_length(request_id) <= 40),
  tenant_id text NOT NULL CHECK (char_length(tenant_id) <= 40),
  session_id text NOT NULL CHECK (char_length(session_id) <= 40),
  router text NOT NULL CHECK (router IN ('rules', 'model', 'rules-fallback')),
  tool text NOT NULL CHECK (tool IN ('none', 'find_destination', 'get_service_summary')),
  outcome text NOT NULL CHECK (outcome IN ('success', 'clarify', 'denied', 'failure')),
  policy text NOT NULL CHECK (char_length(policy) <= 200),
  api_calls integer NOT NULL DEFAULT 0 CHECK (api_calls BETWEEN 0 AND 10),
  prompt_version text CHECK (char_length(prompt_version) <= 40),
  answer text CHECK (char_length(answer) <= 40)
);

CREATE INDEX navigator_audit_events_scope_idx ON public.navigator_audit_events (demo_run_id, tenant_id, created_at DESC);
CREATE INDEX navigator_audit_events_created_at_idx ON public.navigator_audit_events (created_at);

GRANT SELECT, INSERT, DELETE ON public.navigator_audit_events TO service_role;

ALTER TABLE public.navigator_audit_events ENABLE ROW LEVEL SECURITY;
-- No policies on purpose: the browser roles have no access. Only server code reads and writes,
-- after it has applied the demo session's permission and tenant scope.

CREATE OR REPLACE FUNCTION public.navigator_audit_events_no_update()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  RAISE EXCEPTION 'navigator_audit_events is append-only';
END;
$$;

REVOKE EXECUTE ON FUNCTION public.navigator_audit_events_no_update() FROM PUBLIC, anon, authenticated;

CREATE TRIGGER navigator_audit_events_append_only
BEFORE UPDATE ON public.navigator_audit_events
FOR EACH ROW EXECUTE FUNCTION public.navigator_audit_events_no_update();