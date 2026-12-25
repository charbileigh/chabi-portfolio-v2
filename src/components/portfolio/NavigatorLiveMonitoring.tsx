import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import { readOperatorLog } from "@/lib/navigator/operator.functions";
import { liveMetrics } from "@/lib/navigator/live-metrics";
import type { AuditRead } from "@/lib/navigator/audit";

export function NavigatorLiveMonitoring() {
  const read = useServerFn(readOperatorLog);
  const [result, setResult] = useState<AuditRead | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [updated, setUpdated] = useState<string | null>(null);
  const generation = useRef(0);
  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange(() => { generation.current += 1; setResult(null); setError(null); setUpdated(null); setPending(false); });
    return () => { generation.current += 1; data.subscription.unsubscribe(); };
  }, []);
  async function refresh() {
    const id = ++generation.current;
    setPending(true); setResult(null); setError(null);
    try { const next = await read(); if (generation.current === id) { setResult(next); setUpdated(new Date().toLocaleTimeString()); } }
    catch { if (generation.current === id) setError("Sign in as a Navigator operator to view your organisation’s live activity. No private figures are shown publicly."); }
    finally { if (generation.current === id) setPending(false); }
  }
  const metrics = result?.ok ? liveMetrics(result.events) : null;
  const ms = (value: number | null) => value === null ? "Not measured" : value < 1 ? "Under 1 ms" : `${Math.round(value)} ms`;
  return <section aria-labelledby="live-monitoring-title" className="mt-8 rounded-xl border bg-card p-5 md:p-7">
    <p className="eyebrow text-primary">Stage 6.1 · Private live activity</p>
    <h2 id="live-monitoring-title" className="mt-3 text-2xl font-medium">Recent requests in your organisation</h2>
    <p className="mt-3 text-sm leading-relaxed text-muted-foreground">Refresh to read the newest 50 stored signed-in requests from the past seven days, only for your fictional organisation. These are real demo requests, not evaluation scores. Older requests have no timing. Server decision time excludes internet travel and saving the log; requests that never reach a saved answer are not counted.</p>
    <button type="button" onClick={refresh} disabled={pending} className="mt-4 min-h-11 rounded-lg border px-4 py-2 text-sm font-medium">{pending ? "Reading live activity…" : "Refresh live activity"}</button>
    <div aria-live="polite" className="mt-4 text-sm">
      {error && <p>{error} <Link to="/projects/enterprise-ai/demo" className="text-primary link-underline">Open Navigator sign-in</Link></p>}
      {result && !result.ok && <p>{result.reason}</p>}
      {metrics && <><p>Updated {updated} · Latest {metrics.requests} stored requests · {metrics.timed} timed</p><dl className="mt-3 grid gap-4 sm:grid-cols-2">
        <div><dt>Average decision time</dt><dd className="font-medium">{ms(metrics.averageMs)}</dd></div>
        <div><dt>95th-percentile decision time</dt><dd className="font-medium">{ms(metrics.p95Ms)}</dd></div>
        <div><dt>Lookup failures (not access denials)</dt><dd className="font-medium">{metrics.failures}</dd></div>
        <div><dt>AI router fallbacks</dt><dd className="font-medium">{metrics.fallbacks} of {metrics.modelAttempts} AI attempts {metrics.fallbackRate === null ? "(not measured)" : `(${Math.round(metrics.fallbackRate * 100)}%)`}</dd></div>
        <div><dt>Tools selected</dt><dd className="font-medium">{Object.entries(metrics.tools).map(([tool, count]) => `${tool}: ${count}`).join(" · ") || "No stored requests yet"}</dd></div>
        <div><dt>Cost per successful request</dt><dd className="font-medium">Pending · verified billing unavailable</dd></div>
      </dl></>}
    </div>
    <p className="mt-4 text-sm text-muted-foreground">No questions, service values or model text are stored for this monitoring. Tool counts are not tool-selection accuracy; live requests have no independently supplied correct answer.</p>
  </section>;
}
