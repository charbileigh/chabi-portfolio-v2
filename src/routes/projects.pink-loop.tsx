import { createFileRoute, redirect } from "@tanstack/react-router";

// Pink Loop e2e was removed from the portfolio; old links land on the project list.
export const Route = createFileRoute("/projects/pink-loop")({
  beforeLoad: () => {
    throw redirect({ to: "/", hash: "work", statusCode: 301 });
  },
});
