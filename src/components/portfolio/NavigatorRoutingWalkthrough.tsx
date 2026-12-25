import { useState } from "react";
import { ArrowLeft, ArrowRight, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { correctedWalkthrough, navigatorWalkthrough as walkthrough } from "@/content/navigator-walkthrough";

export function NavigatorRoutingWalkthrough() {
  const [index, setIndex] = useState(0);
  const step = walkthrough.steps[index]!;
  const results = correctedWalkthrough();
  const current = results[index]!;
  // Earlier behaviour is shown from recorded replies, without reintroducing the old router into the demo.
  const beforeMessage = step.beforeMessage ?? current.message;
  const beforeLookups = step.beforeLookups ?? current.apiCalls;
  return <section aria-labelledby="routing-walkthrough-title" className="mt-8 rounded-xl border bg-card p-5 md:p-8">
    <p className="eyebrow text-primary">Interactive routing walkthrough</p>
    <h2 id="routing-walkthrough-title" className="mt-3 text-2xl font-medium">{walkthrough.title}</h2>
    <p className="mt-3 max-w-[80ch] leading-relaxed text-muted-foreground">{walkthrough.intro}</p>
    <ol aria-label="Walkthrough progress" className="mt-5 grid gap-2 sm:grid-cols-3 lg:grid-cols-5">
      {walkthrough.steps.map((item, position) => <li key={item.label} aria-current={position === index ? "step" : undefined} className={`rounded-lg border px-3 py-3 text-sm ${position === index ? "border-primary bg-secondary font-medium" : "text-muted-foreground"}`}>{position + 1}. {item.label}</li>)}
    </ol>
    <div aria-live="polite" aria-atomic="true" className="mt-5">
      <div className="rounded-lg border bg-secondary/30 p-4">
        <p className="text-sm font-medium">Step {index + 1} of {walkthrough.steps.length} · {step.scenario}</p>
        <h3 className="mt-2 text-lg font-medium">{step.label}</h3>
        <p className="mt-2 text-sm text-muted-foreground">You ask</p>
        <p className="mt-1 text-lg">“{step.question}”</p>
      </div>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <article aria-label="Before the fix" className="min-w-0 rounded-lg border p-5">
          <h3 className="font-medium">Before the fix</h3>
          <p className="mt-1 text-xs text-muted-foreground">Earlier rule-based behaviour</p>
          <p className="mt-4 break-words leading-relaxed" data-testid="walkthrough-before">{beforeMessage}</p>
          <p className="mt-4 border-t pt-4 text-sm leading-relaxed text-muted-foreground">{step.before}</p>
          <p className="mt-3 text-sm font-medium">Service lookups: {beforeLookups}</p>
        </article>
        <article aria-label="After the fix" className="min-w-0 rounded-lg border border-primary/40 bg-secondary/20 p-5">
          <h3 className="font-medium">After the fix</h3>
          <p className="mt-1 text-xs text-muted-foreground">Current rule-based routing</p>
          <p className="mt-4 break-words leading-relaxed" data-testid="walkthrough-after">{current.message}</p>
          <p className="mt-4 border-t pt-4 text-sm leading-relaxed text-muted-foreground">{step.after}</p>
          <p className="mt-3 text-sm font-medium">Service lookups: {current.apiCalls}</p>
        </article>
      </div>
    </div>
    <div className="mt-5 flex flex-wrap gap-3">
      <Button type="button" variant="outline" size="lg" disabled={index === 0} onClick={() => setIndex(value => value - 1)}><ArrowLeft aria-hidden="true" />Previous step</Button>
      <Button type="button" size="lg" disabled={index === walkthrough.steps.length - 1} onClick={() => setIndex(value => value + 1)}>Next step<ArrowRight aria-hidden="true" /></Button>
      <Button type="button" variant="ghost" size="lg" disabled={index === 0} onClick={() => setIndex(0)}><RotateCcw aria-hidden="true" />Restart walkthrough</Button>
    </div>
    <p className="mt-5 text-xs leading-relaxed text-muted-foreground">{walkthrough.evidence}</p>
  </section>;
}