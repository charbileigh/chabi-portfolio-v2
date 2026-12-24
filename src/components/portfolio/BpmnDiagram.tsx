import { TransformWrapper, TransformComponent } from 'react-zoom-pan-pinch';
import { Button } from '@/components/ui/button';
import type { ProjectProcess } from '@/content/project-processes';

function Task({ x, y, lines }: { x: number; y: number; lines: [string, string] }) {
  return <g><rect x={x} y={y} width="160" height="74" rx="10" fill="var(--secondary)" stroke="var(--foreground)" strokeWidth="1.5" />{lines.map((line, i) => <text key={line} x={x + 80} y={y + 30 + i * 21} textAnchor="middle" fontSize="15">{line}</text>)}</g>;
}

export function BpmnDiagram({ name, process, headingLevel = 3, note = 'Simplified BPMN process view of the current implementation.' }: { name: string; process: Omit<ProjectProcess, 'ai'>; headingLevel?: 3 | 4; note?: string }) {
  const Heading = headingLevel === 4 ? 'h4' : 'h3';
  const title = `${name} · BPMN workflow`;
  const arrow = `${process.id}-arrow`;
  return <figure className="overflow-hidden rounded-xl border bg-card">
    <figcaption className="border-b p-5"><Heading className="text-xl font-medium">{title}</Heading><p className="mt-2 text-sm leading-relaxed text-muted-foreground">{note} One process pool, responsibility lanes and an exclusive decision with a retry path; not an executable BPMN model.</p></figcaption>
    <TransformWrapper minScale={0.75} maxScale={3} initialScale={1} smooth={true} wheel={{ step: 0.0015 }} doubleClick={{ disabled: true }}>
      {({ zoomIn, zoomOut, resetTransform }) => <>
        <div className="flex flex-wrap items-center gap-2 border-b px-4 py-3">
          <Button size="sm" variant="outline" onClick={() => void zoomIn()} aria-label={`Zoom in ${title}`}>+</Button>
          <Button size="sm" variant="outline" onClick={() => void zoomOut()} aria-label={`Zoom out ${title}`}>−</Button>
          <Button size="sm" variant="ghost" onClick={() => void resetTransform()} aria-label={`Reset ${title}`}>Reset view</Button>
          <span className="text-xs text-muted-foreground">Scroll or pinch to zoom · drag to pan</span>
        </div>
        <TransformComponent wrapperStyle={{ width: '100%', touchAction: 'none' }} contentStyle={{ width: '100%' }}>
          <svg viewBox="0 0 1040 640" className="block w-full text-foreground" role="img" aria-label={title}>
            <title>{title}</title><desc>{process.flows.join(' ')}</desc>
            <defs><marker id={arrow} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10 Z" fill="var(--foreground)" /></marker></defs>
            <rect x="15" y="15" width="1010" height="610" fill="var(--background)" stroke="var(--border)" />
            <text x="35" y="45" fontSize="17" fontWeight="600">{process.participant}</text>
            <path d="M15 65 H1025 M15 335 H1025 M125 65 V625" fill="none" stroke="var(--border)" />
            <text transform="translate(75 200) rotate(-90)" textAnchor="middle" fontSize="16">{process.lanes[0]}</text>
            <text transform="translate(75 480) rotate(-90)" textAnchor="middle" fontSize="16">{process.lanes[1]}</text>
            <g fill="none" stroke="var(--foreground)" strokeWidth="1.5" markerEnd={`url(#${arrow})`}>
              <path d="M189 145 H230" /><path d="M310 182 V443" /><path d="M390 480 H520" />
              <path d="M560 440 V145 H680" /><path d="M840 145 H941" />
              <path d="M600 480 H680" /><path d="M760 443 V297" />
              <path d="M680 260 H455 V420 H310 V443" />
            </g>
            <circle cx="170" cy="145" r="19" fill="var(--background)" stroke="var(--foreground)" strokeWidth="1.5" />
            <text x="170" y="190" textAnchor="middle" fontSize="13">{process.start}</text>
            <Task x={230} y={108} lines={process.prepare} /><Task x={230} y={443} lines={process.execute} />
            <path d="M560 440 L600 480 L560 520 L520 480 Z" fill="var(--secondary)" stroke="var(--foreground)" strokeWidth="1.5" />
            <path d="M550 470 L570 490 M570 470 L550 490" stroke="var(--foreground)" strokeWidth="2" />
            {process.decision.map((line, i) => <text key={line} x="560" y={555 + i * 20} textAnchor="middle" fontSize="14">{line}</text>)}
            <text x="578" y="380" fontSize="14" fill="var(--primary)">Yes</text><text x="633" y="465" fontSize="14" fill="var(--primary)">No</text>
            <Task x={680} y={108} lines={process.review} /><Task x={680} y={443} lines={process.recover} /><Task x={680} y={223} lines={process.revise} />
            <text x="470" y="283" fontSize="14" fill="var(--primary)">Retry / continue</text>
            <circle cx="960" cy="145" r="19" fill="var(--background)" stroke="var(--foreground)" strokeWidth="4" />
            <text x="950" y="190" textAnchor="middle" fontSize="12">{process.end}</text>
          </svg>
        </TransformComponent>
      </>}
    </TransformWrapper>
    <div className="border-t px-5 py-4 text-xs leading-relaxed text-muted-foreground">Legend: thin circle = start · thick circle = end · rounded rectangle = task · diamond with X = exclusive gateway · solid arrow = sequence flow · lanes = responsibilities within this process.</div>
    <details className="border-t p-5"><summary className="cursor-pointer text-sm font-medium">Read the BPMN workflow as text</summary><ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-muted-foreground">{process.flows.map((flow) => <li key={flow}>{flow}</li>)}</ol></details>
  </figure>;
}
