CREATE TYPE public.navigator_role AS ENUM ('operator', 'helpdesk');

CREATE TABLE public.navigator_memberships (
  user_id uuid PRIMARY KEY,
  tenant_id text NOT NULL CHECK (tenant_id IN ('TENANT-DEMO-A', 'TENANT-DEMO-B')),
  role public.navigator_role NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

REVOKE ALL ON public.navigator_memberships FROM anon, authenticated;
GRANT SELECT ON public.navigator_memberships TO authenticated;
GRANT ALL ON public.navigator_memberships TO service_role;

ALTER TABLE public.navigator_memberships ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Members read their own membership"
ON public.navigator_memberships FOR SELECT TO authenticated
USING (user_id = (SELECT auth.uid()));

ALTER TABLE public.navigator_audit_events ADD COLUMN user_id uuid;

CREATE INDEX navigator_audit_events_tenant_signed_in_idx
ON public.navigator_audit_events (tenant_id, created_at DESC) WHERE user_id IS NOT NULL;

-- The browser roles may read only these columns: never the account id or the demo-run handle.
REVOKE ALL ON public.navigator_audit_events FROM anon, authenticated;
GRANT SELECT (id, created_at, request_id, tenant_id, session_id, router, tool, outcome, policy, api_calls, prompt_version, answer)
ON public.navigator_audit_events TO authenticated;

CREATE POLICY "Operators read signed-in entries for their own tenant"
ON public.navigator_audit_events FOR SELECT TO authenticated
USING (
  user_id IS NOT NULL
  AND tenant_id IN (
    SELECT m.tenant_id FROM public.navigator_memberships m
    WHERE m.user_id = (SELECT auth.uid()) AND m.role = 'operator'
  )
);