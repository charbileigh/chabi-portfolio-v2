import { createFileRoute } from "@tanstack/react-router";

import { handleNavigatorRequest } from "@/lib/navigator/model.server";

// Public endpoint for the Enterprise AI Navigator demo's model stage. Input is validated and capped in
// handleNavigatorRequest; it reads only fictional fixtures and returns no private data.
export const Route = createFileRoute("/api/public/navigator")({
  server: { handlers: { POST: ({ request }) => handleNavigatorRequest(request) } },
});
