ALTER TABLE public.navigator_audit_events
  ADD COLUMN retry_of text CHECK (retry_of IS NULL OR retry_of ~ '^REQ-DEMO-[0-9]{3,6}$');

COMMENT ON COLUMN public.navigator_audit_events.retry_of IS 'Request ID of the original failed lookup when this entry is a retry; null otherwise.';

GRANT SELECT (retry_of) ON public.navigator_audit_events TO authenticated;