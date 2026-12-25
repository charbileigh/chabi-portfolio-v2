import { useState, type FormEvent } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { lovable } from "@/integrations/lovable";
import { supabase } from "@/integrations/supabase/client";
import type { AuditRead } from "@/lib/navigator/audit";
import { askOperator, getOperatorAccess, joinNavigatorOrganisation, readOperatorLog } from "@/lib/navigator/operator.functions";
import type { OperatorReply } from "@/lib/navigator/operator.server";
import { NAVIGATOR_TENANTS, roleLabels, type Membership, type NavigatorRole, type NavigatorTenant, type OperatorAsk } from "@/lib/navigator/operator";

/** Where sign-in should return to. Read once by the root auth listener after the provider or email link sends the visitor back. */
export const NAVIGATOR_RETURN_KEY = "navigator-return";
export const NAVIGATOR_ACCESS_KEY = ["navigator-access"] as const;

type Access = { signedIn: false } | { signedIn: true; email: string; membership: Membership | null };
export type NavigatorAccount = {
  status: "loading" | "signedOut" | "needsOrganisation" | "member" | "error";
  email: string | null;
  membership: Membership | null;
  ask: (input: OperatorAsk) => Promise<OperatorReply | null>;
  readLog: () => Promise<AuditRead>;
  join: (tenant: NavigatorTenant, role: NavigatorRole) => Promise<void>;
  signOut: () => Promise<void>;
};

export function useNavigatorAccount(): NavigatorAccount {
  const queryClient = useQueryClient();
  const getAccess = useServerFn(getOperatorAccess);
  const joinFn = useServerFn(joinNavigatorOrganisation);
  const askFn = useServerFn(askOperator);
  const readFn = useServerFn(readOperatorLog);
  const query = useQuery({
    queryKey: NAVIGATOR_ACCESS_KEY,
    queryFn: async (): Promise<Access> => {
      const { data } = await supabase.auth.getSession();
      if (!data.session) return { signedIn: false };
      const { membership } = await getAccess();
      return { signedIn: true, email: data.session.user.email ?? "your account", membership };
    },
    staleTime: 60_000,
    retry: false,
  });
  const access = query.data;
  const status = query.isError ? "error" : !access ? "loading" : !access.signedIn ? "signedOut" : access.membership ? "member" : "needsOrganisation";
  return {
    status,
    email: access?.signedIn ? access.email : null,
    membership: access?.signedIn ? access.membership : null,
    ask: async input => (await askFn({ data: input })).reply,
    readLog: () => readFn(),
    join: async (tenant, role) => { await joinFn({ data: { tenant, role } }); await queryClient.invalidateQueries({ queryKey: NAVIGATOR_ACCESS_KEY }); },
    signOut: async () => {
      await queryClient.cancelQueries();
      await supabase.auth.signOut();
      await queryClient.resetQueries({ queryKey: NAVIGATOR_ACCESS_KEY });
    },
  };
}

const field = "min-h-11 w-full min-w-0 rounded-md border bg-background px-3 text-base focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";
const provider = "min-h-11 w-full justify-center gap-[10px] px-3 text-sm font-medium";

function GoogleLogo() {
  return <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className="size-[18px] shrink-0"><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"/><path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/></svg>;
}

function SignIn() {
  const queryClient = useQueryClient();
  const [mode, setMode] = useState<"signIn" | "signUp" | "forgot">("signIn");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<{ kind: "error" | "info"; text: string } | null>(null);
  const done = () => queryClient.invalidateQueries({ queryKey: NAVIGATOR_ACCESS_KEY });

  async function withGoogle() {
    setNote(null);
    window.sessionStorage.setItem(NAVIGATOR_RETURN_KEY, "1");
    const result = await lovable.auth.signInWithOAuth("google", { redirect_uri: window.location.origin });
    if (result.error) { setNote({ kind: "error", text: "Sign-in did not complete. Please try again." }); return; }
    if (result.redirected) return;
    window.sessionStorage.removeItem(NAVIGATOR_RETURN_KEY);
    await done();
  }
  async function submit(event: FormEvent) {
    event.preventDefault();
    setNote(null); setBusy(true);
    try {
      if (mode === "forgot") {
        const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/reset-password` });
        setNote(error ? { kind: "error", text: "The reset email could not be sent. Check the address and try again." } : { kind: "info", text: "If that address has an account, a reset link is on its way." });
      } else if (mode === "signUp") {
        window.sessionStorage.setItem(NAVIGATOR_RETURN_KEY, "1");
        const { data, error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: window.location.origin } });
        if (error) setNote({ kind: "error", text: error.message });
        else if (data.session) await done();
        else setNote({ kind: "info", text: "Check your email and open the confirmation link. You will be signed in when you come back." });
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) setNote({ kind: "error", text: "That email and password did not match an account." });
        else await done();
      }
    } finally { setBusy(false); }
  }

  return <div className="space-y-4">
    <div>
      <Button type="button" variant="outline" className={`${provider} border-[#747775] bg-white text-[#1F1F1F] hover:bg-white hover:text-[#1F1F1F] dark:border-[#8E918F] dark:bg-[#131314] dark:text-[#E3E3E3] dark:hover:bg-[#131314] dark:hover:text-[#E3E3E3]`} onClick={() => void withGoogle()}><GoogleLogo />Continue with Google</Button>
    </div>
    <form onSubmit={submit} className="space-y-3 border-t pt-4">
      <p className="text-sm font-medium">{mode === "signUp" ? "Create an account with email" : mode === "forgot" ? "Reset your password" : "Or sign in with email"}</p>
      <div><label htmlFor="navigator-email" className="text-sm">Email</label><input id="navigator-email" type="email" required autoComplete="email" value={email} onChange={event => setEmail(event.target.value)} className={`mt-1 ${field}`} /></div>
      {mode !== "forgot" && <div><label htmlFor="navigator-password" className="text-sm">Password</label><input id="navigator-password" type="password" required minLength={8} autoComplete={mode === "signUp" ? "new-password" : "current-password"} value={password} onChange={event => setPassword(event.target.value)} className={`mt-1 ${field}`} />{mode === "signUp" && <p className="mt-1 text-xs text-muted-foreground">At least 8 characters.</p>}</div>}
      <Button type="submit" className="min-h-11 w-full" disabled={busy}>{mode === "signUp" ? "Create account" : mode === "forgot" ? "Send reset link" : "Sign in"}</Button>
      <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm">
        {mode !== "signIn" && <button type="button" className="min-h-11 underline underline-offset-4" onClick={() => { setMode("signIn"); setNote(null); }}>I have an account</button>}
        {mode !== "signUp" && <button type="button" className="min-h-11 underline underline-offset-4" onClick={() => { setMode("signUp"); setNote(null); }}>Create an account</button>}
        {mode === "signIn" && <button type="button" className="min-h-11 underline underline-offset-4" onClick={() => { setMode("forgot"); setNote(null); }}>Forgot password?</button>}
      </div>
    </form>
    <p role={note?.kind === "error" ? "alert" : "status"} className="min-h-5 text-sm leading-relaxed">{note?.text}</p>
  </div>;
}

function ChooseOrganisation({ account }: { account: NavigatorAccount }) {
  const [tenant, setTenant] = useState<NavigatorTenant>(NAVIGATOR_TENANTS[0]);
  const [role, setRole] = useState<NavigatorRole>("operator");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true); setError("");
    try { await account.join(tenant, role); } catch { setError("Your choice could not be saved. Please try again."); } finally { setBusy(false); }
  }
  const option = "flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border px-4 py-2 text-sm has-checked:border-primary has-checked:bg-secondary";
  return <form onSubmit={submit} className="space-y-4">
    <p className="text-sm leading-relaxed text-muted-foreground">Choose one fictional organisation and role. This is saved to your account and cannot be changed afterwards, so an account can never switch to look at another organisation.</p>
    <fieldset><legend className="text-sm font-medium">Organisation</legend><div className="mt-2 space-y-2">{NAVIGATOR_TENANTS.map(item => <label key={item} className={option}><input type="radio" name="navigator-tenant" checked={tenant === item} onChange={() => setTenant(item)} className="size-4 accent-(--primary)" /><span>{item}</span></label>)}</div></fieldset>
    <fieldset><legend className="text-sm font-medium">Role</legend><div className="mt-2 space-y-2">{(Object.keys(roleLabels) as NavigatorRole[]).map(item => <label key={item} className={option}><input type="radio" name="navigator-role" checked={role === item} onChange={() => setRole(item)} className="size-4 accent-(--primary)" /><span className="min-w-0 break-words">{roleLabels[item]}</span></label>)}</div></fieldset>
    <Button type="submit" className="min-h-11" disabled={busy}>Save my organisation</Button>
    <p role="alert" className="min-h-5 text-sm">{error}</p>
  </form>;
}

export function NavigatorAccountPanel({ account }: { account: NavigatorAccount }) {
  return <div className="rounded-lg border p-4" data-testid="navigator-account">
    {account.status === "loading" && <p className="text-sm text-muted-foreground">Checking sign-in…</p>}
    {account.status === "error" && <p className="text-sm">Your account could not be checked. Reload the page and try again.</p>}
    {account.status === "signedOut" && <SignIn />}
    {(account.status === "needsOrganisation" || account.status === "member") && <div className="space-y-4">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
        <p className="min-w-0 break-words text-sm">Signed in as <span className="font-medium">{account.email}</span></p>
        <Button type="button" variant="outline" className="min-h-11" onClick={() => void account.signOut()}>Sign out</Button>
      </div>
      {account.membership ? <p className="text-sm leading-relaxed">{roleLabels[account.membership.role]} · <span className="font-medium">{account.membership.tenant}</span> · shown in the log as <span className="font-mono">{account.membership.code}</span></p> : <ChooseOrganisation account={account} />}
    </div>}
  </div>;
}
