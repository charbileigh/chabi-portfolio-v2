import { useState } from "react";
import { Check, ChevronDown, Copy } from "lucide-react";
import { TransformWrapper, TransformComponent } from "react-zoom-pan-pinch";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { roseQueryLld as lld } from "@/content/rose-query-lld";
import pythonSource from "@/content/rose-query-exercise.py?raw";

function PythonCode() {
  // React escapes every token; no HTML from the source is injected.
  const tokens = pythonSource.split(/("""[\s\S]*?"""|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|#[^\n]*|\b(?:from|import|class|def|return|if|else|with|as|try|except|lambda|for|in|not|is|None|True|False|nonlocal)\b|\b\d+\b)/g);
  return <pre className="max-h-[420px] overflow-auto bg-background p-4 text-xs leading-6" tabIndex={0} aria-label="Python implementation code"><code>{tokens.map((token, i) => <span key={i} className={token.startsWith("#") || token.startsWith('"""') ? "text-muted-foreground" : /^["']/.test(token) ? "text-primary" : /^(from|import|class|def|return|if|else|with|as|try|except|lambda|for|in|not|is|None|True|False|nonlocal|\d+)$/.test(token) ? "font-semibold text-primary" : undefined}>{token}</span>)}</code></pre>;
}

export function RoseQueryLld() {
  const [open, setOpen] = useState(false);
  const [copyStatus, setCopyStatus] = useState("");
  async function copyCode() {
    try {
      await navigator.clipboard.writeText(pythonSource);
      setCopyStatus("Code copied.");
    } catch {
      setCopyStatus("Copy unavailable. Select the code to copy it manually.");
    }
  }
  return <section aria-labelledby="lld-title" className="border-t pt-8">
    <p className="folio">Low-level design · Python exercise</p>
    <h2 id="lld-title" className="mt-3 text-3xl font-medium tracking-[-0.04em]">{lld.title}</h2>
    <p className="mt-3 text-sm text-primary">Interview-style Python design exercise · Newly created from the browser application’s behaviour, not its production implementation.</p>
    <h3 className="mt-5 font-medium">The challenge</h3>
    <p className="mt-2 max-w-[75ch] text-sm leading-relaxed text-muted-foreground">{lld.challenge}</p>
    <h3 className="mt-5 font-medium">01. Functional requirements</h3>
    <ul className="mt-2 grid list-disc gap-x-8 gap-y-1 pl-5 text-sm text-muted-foreground sm:grid-cols-2">{lld.requirements.map(item => <li key={item}>{item}</li>)}</ul>
    <h3 className="mt-5 font-medium">02. Core entities</h3>
    <figure className="mt-3 overflow-hidden rounded-lg border bg-card">
      <figcaption className="sr-only">SQL challenge checker UML class diagram</figcaption>
      <TransformWrapper minScale={0.75} maxScale={3} initialScale={1} smooth wheel={{ step: 0.0015 }} doubleClick={{ disabled: true }}>
        {({ zoomIn, zoomOut, resetTransform }) => <>
          <div className="flex flex-wrap items-center gap-2 border-b px-4 py-2">
            <Button size="sm" variant="outline" onClick={() => void zoomIn()} aria-label="Zoom in SQL checker UML">+</Button>
            <Button size="sm" variant="outline" onClick={() => void zoomOut()} aria-label="Zoom out SQL checker UML">−</Button>
            <Button size="sm" variant="ghost" onClick={() => void resetTransform()} aria-label="Reset SQL checker UML">Reset view</Button>
            <span className="text-xs text-muted-foreground">Scroll or pinch to zoom · drag to pan</span>
          </div>
          <TransformComponent wrapperStyle={{ width: "100%", touchAction: "none" }} contentStyle={{ width: "100%" }}>
            <svg viewBox="0 0 940 375" className="block w-full text-foreground" role="img" aria-label="SQL challenge checker UML class diagram">
              <title>SQL challenge checker UML class diagram</title><desc>{lld.relationships.join(" ")}</desc>
              <defs><marker id="lld-association" viewBox="0 0 12 12" refX="11" refY="6" markerWidth="9" markerHeight="9" orient="auto"><path d="M1 1 L11 6 L1 11" fill="none" stroke="var(--primary)" strokeWidth="1.5" /></marker></defs>
              <g fill="none" stroke="var(--primary)" strokeWidth="1.5" markerEnd="url(#lld-association)">
                <path d="M650 235 H630 V325 H160 V260" />
                <path d="M650 170 H610" />
                <path d="M330 170 H290" strokeDasharray="6 4" />
              </g>
              <g fontSize="13" fill="var(--primary)" textAnchor="middle"><text x="410" y="348">holds challenge · 1</text><text x="630" y="152">1</text><text x="310" y="152">uses</text></g>
              {lld.classes.map((entity, i) => {
                const x = 10 + i * 320;
                const divider = 100 + entity.attributes.length * 25;
                return <g key={entity.name}>
                  <rect x={x} y="45" width="280" height="215" fill="var(--secondary)" stroke="var(--border)" />
                  <path d={`M${x} 90 H${x + 280} M${x} ${divider} H${x + 280}`} stroke="var(--border)" />
                  <text x={x + 140} y="74" textAnchor="middle" fontSize="19" fontWeight="600" fill="var(--foreground)">{entity.name}</text>
                  {entity.attributes.map((line, j) => <text key={line} x={x + 14} y={116 + j * 25} fontSize="15" fill="var(--foreground)">{line}</text>)}
                  {entity.methods.map((line, j) => <text key={line} x={x + 14} y={divider + 26 + j * 25} fontSize="14" fill="var(--foreground)">{line}</text>)}
                </g>;
              })}
            </svg>
          </TransformComponent>
        </>}
      </TransformWrapper>
      <details className="border-t px-4 py-3 text-xs leading-relaxed text-muted-foreground"><summary className="cursor-pointer font-medium">Read UML relationships as text</summary><ul className="mt-2 space-y-2">{lld.relationships.map(item => <li key={item}>{item}</li>)}</ul></details>
    </figure>
    <h3 className="mt-5 font-medium">03. Design approach</h3>
    <p className="mt-2 max-w-[85ch] text-sm leading-relaxed text-muted-foreground">{lld.approach}</p>
    <p className="mt-2 max-w-[85ch] text-sm leading-relaxed text-muted-foreground">{lld.validation} A match applies to the seeded sample data, not every possible dataset.</p>
    <h3 className="mt-5 font-medium">04. Python implementation</h3>
    <Collapsible open={open} onOpenChange={setOpen} className="mt-3 overflow-hidden rounded-lg border">
      <CollapsibleTrigger asChild><Button variant="ghost" className="h-auto w-full justify-between rounded-none px-4 py-3">View Python implementation <ChevronDown className={open ? "rotate-180" : ""} /></Button></CollapsibleTrigger>
      <CollapsibleContent>
        <div className="flex flex-wrap items-center justify-between gap-3 border-y px-4 py-2"><span className="text-xs text-muted-foreground">Python · Standard library only · Inject sample seed and challenge configuration</span><Button size="sm" variant="outline" onClick={() => void copyCode()}><Copy /> Copy code</Button><span role="status" className="w-full text-xs text-muted-foreground">{copyStatus}</span></div>
        <PythonCode />
      </CollapsibleContent>
    </Collapsible>
    <h3 className="mt-5 font-medium">05. Design considerations</h3>
    <ul className="mt-2 flex flex-wrap gap-2">{lld.considerations.map(item => <li key={item} className="rounded-full bg-secondary px-3 py-1 text-xs text-muted-foreground">{item}</li>)}</ul>
    <h3 className="mt-5 font-medium">06. Extensibility</h3>
    <p className="mt-2 max-w-[85ch] text-sm leading-relaxed text-muted-foreground">{lld.extensibility}</p>
  </section>;
}

export function RoseQueryEvaluation() {
  return <div>
    <p className="flex items-start gap-2 text-sm text-primary"><Check className="mt-0.5 size-4 shrink-0" />Python exercise: 12/12 documented SQL examples passed.</p>
    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">Checked against Rose Query’s tests/attempts.json; six additional safety and tutor tests passed. This does not test live AI hints or change the browser application.</p>
  </div>;
}