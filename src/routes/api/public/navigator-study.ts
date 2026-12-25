import { createFileRoute } from "@tanstack/react-router";

import { handleStudyRequest } from "@/lib/navigator/study.server";

// Public endpoint for the Navigator usability study. It only accepts results for a valid invitation code,
// validates and caps every value, decides correctness itself and returns no stored data about other participants.
export const Route = createFileRoute("/api/public/navigator-study")({
  server: { handlers: { POST: ({ request }) => handleStudyRequest(request) } },
});
