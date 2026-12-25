import { createFileRoute } from "@tanstack/react-router";

import { handleAuditRead } from "@/lib/navigator/audit.server";

// Public endpoint for the Navigator demo's stored audit log. It holds fictional demo events only (no questions,
// record values or visitor details); handleAuditRead checks the demo user's audit permission and tenant before returning anything.
export const Route = createFileRoute("/api/public/navigator-audit")({
  server: { handlers: { POST: ({ request }) => handleAuditRead(request) } },
});
