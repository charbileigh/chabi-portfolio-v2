import { TransformWrapper, TransformComponent } from "react-zoom-pan-pinch";
import { Button } from "@/components/ui/button";
import type { SystemDiagramContent } from "@/content/project-systems";

export function SystemDiagram({ diagram, headingLevel = 3 }: { diagram: SystemDiagramContent; headingLevel?: 3 | 4 }) {
  const Heading = headingLevel === 4 ? "h4" : "h3";
  return (
    <figure className="overflow-hidden rounded-xl border bg-card">
      <figcaption className="border-b p-5">
        <Heading className="text-xl font-medium">{diagram.title}</Heading>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{diagram.description}</p>
      </figcaption>
      <TransformWrapper minScale={0.75} maxScale={3} initialScale={1} smooth={true} wheel={{ step: 0.0015 }} doubleClick={{ disabled: true }}>
        {({ zoomIn, zoomOut, resetTransform }) => (
          <>
            <div className="flex flex-wrap items-center gap-2 border-b px-4 py-3">
              <Button size="sm" variant="outline" onClick={() => void zoomIn()} aria-label={`Zoom in ${diagram.title}`}>+</Button>
              <Button size="sm" variant="outline" onClick={() => void zoomOut()} aria-label={`Zoom out ${diagram.title}`}>−</Button>
              <Button size="sm" variant="ghost" onClick={() => void resetTransform()} aria-label={`Reset ${diagram.title}`}>Reset view</Button>
              <span className="text-xs text-muted-foreground">Scroll or pinch to zoom · drag to pan</span>
            </div>
            <TransformComponent wrapperStyle={{ width: "100%", touchAction: "none" }} contentStyle={{ width: "100%" }}>
              <svg viewBox="0 0 900 440" className="block w-full text-foreground" role="img" aria-label={diagram.title}>
                <title>{diagram.title}</title>
                <desc>{diagram.description} {diagram.flows.join(" ")}</desc>
                <defs>
                  <marker id={`${diagram.id}-arrow`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                    <path d="M0 0 L10 5 L0 10 z" fill="var(--primary)" />
                  </marker>
                </defs>
                <rect x="15" y="15" width="870" height="410" rx="18" fill="var(--background)" stroke="var(--border)" strokeDasharray="6 5" />
                <text x="35" y="45" fontSize="14" fill="var(--muted-foreground)">{diagram.boundary}</text>
                {diagram.edges.map((edge, index) => (
                  <g key={index}>
                    <path d={edge.path} fill="none" stroke="var(--primary)" strokeWidth="2" markerEnd={`url(#${diagram.id}-arrow)`} />
                    <text x={edge.x} y={edge.y} textAnchor="middle" fontSize="13" fill="var(--primary)">{edge.label}</text>
                  </g>
                ))}
                {diagram.nodes.map((node) => (
                  <g key={node.title}>
                    <rect x={node.x} y={node.y} width="235" height="100" rx="12" fill="var(--secondary)" stroke="var(--border)" />
                    <text x={node.x + 16} y={node.y + 30} fontSize={node.title.length > 22 ? "15" : "17"} fontWeight="600" fill="var(--foreground)">{node.title}</text>
                    {node.lines.map((line, index) => <text key={line} x={node.x + 16} y={node.y + 55 + index * 20} fontSize="14" fill="var(--muted-foreground)">{line}</text>)}
                  </g>
                ))}
              </svg>
            </TransformComponent>
          </>
        )}
      </TransformWrapper>
      <details className="border-t p-5">
        <summary className="cursor-pointer text-sm font-medium">Read the diagram as text</summary>
        <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-muted-foreground">
          {diagram.flows.map((flow) => <li key={flow}>{flow}</li>)}
        </ol>
      </details>
    </figure>
  );
}