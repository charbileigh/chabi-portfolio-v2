import { useEffect, useState, type FormEvent } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";

const description = "Set a new password for your Enterprise AI Navigator demo account.";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Reset password · Enterprise AI Navigator demo" },
      { name: "description", content: description },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Reset password · Enterprise AI Navigator demo" },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ResetPassword,
});

function ResetPassword() {
  /** True only when the page was opened from a password-reset email. */
  const [recovery, setRecovery] = useState<boolean | null>(null);
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [state, setState] = useState<{ kind: "idle" | "done" | "error"; text: string }>({ kind: "idle", text: "" });
  useEffect(() => { setRecovery(window.location.hash.includes("type=recovery")); }, []);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);
    setState(error ? { kind: "error", text: "The password could not be changed. Open the link from your email again and retry." } : { kind: "done", text: "Your password has been changed and you are signed in." });
  }

  return <main className="wrap flex min-h-screen items-center justify-center bg-background py-12">
    <div className="w-full max-w-md rounded-xl border bg-card p-6 md:p-8">
      <h1 className="text-2xl font-medium">Set a new password</h1>
      {recovery === false && <p className="mt-4 leading-relaxed text-muted-foreground">This page only works from the link in a password-reset email. Request a new link from the demo’s sign-in form.</p>}
      {recovery && state.kind !== "done" && <form onSubmit={submit} className="mt-5 space-y-4">
        <div><label htmlFor="new-password" className="text-sm font-medium">New password</label><input id="new-password" type="password" required minLength={8} autoComplete="new-password" value={password} onChange={event => setPassword(event.target.value)} className="mt-2 min-h-11 w-full rounded-md border bg-background px-3 text-base focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring" /><p className="mt-1 text-xs text-muted-foreground">At least 8 characters.</p></div>
        <Button type="submit" className="min-h-11 w-full" disabled={busy}>Change password</Button>
      </form>}
      <p role={state.kind === "error" ? "alert" : "status"} className="mt-4 min-h-5 text-sm leading-relaxed">{state.text}</p>
      <Link to="/projects/enterprise-ai/demo" className="mt-4 inline-flex min-h-11 items-center text-sm link-underline">Back to the Navigator demo</Link>
    </div>
  </main>;
}
