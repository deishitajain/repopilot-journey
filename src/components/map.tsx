import { useState } from "react";
import { Say } from "@/components/steps";
import { useAnalysis } from "@/lib/analysis-context";
import { said } from "@/lib/steps";
import type { ArchGraphNode } from "@/lib/types";

const W = 196;
const H = 46;

/** The files and the imports between them. Entry points are on the left. */
export function Map() {
  const { graph, journey, unit } = useAnalysis();
  const [picked, setPicked] = useState(graph.nodes[0]?.id);
  if (!graph.nodes.length) return <p>No connections were found in the code that was read.</p>;

  const at = new globalThis.Map(graph.nodes.map((n) => [n.id, n.position]));
  const xs = graph.nodes.map((n) => n.position.x);
  const ys = graph.nodes.map((n) => n.position.y);
  const box = [
    Math.min(...xs) - 8,
    Math.min(...ys) - 14,
    Math.max(...xs) - Math.min(...xs) + W + 16,
    Math.max(...ys) - Math.min(...ys) + H + 28,
  ];
  const stop = (id: string) => journey.findIndex((s) => s.file === id) + 1;
  const current = graph.nodes.find((n) => n.id === picked);

  const path = (from: string, to: string) => {
    const a = at.get(from)!;
    const b = at.get(to)!;
    const [ay, by] = [a.y + H / 2, b.y + H / 2];
    if (a.x === b.x)
      return `M${a.x + W} ${ay}C${a.x + W + 46} ${ay} ${a.x + W + 46} ${by} ${a.x + W} ${by}`;
    const right = b.x > a.x;
    const x1 = right ? a.x + W : a.x;
    const x2 = right ? b.x : b.x + W;
    const mid = (x1 + x2) / 2;
    return `M${x1} ${ay}C${mid} ${ay} ${mid} ${by} ${x2} ${by}`;
  };
  const lit = (e: { source: string; target: string }) => e.source === picked || e.target === picked;
  const edges = [...graph.edges].sort((a, b) => Number(lit(a)) - Number(lit(b)));

  return (
    <div className="map">
      <div className="map-scroll" tabIndex={0} role="group" aria-label={`Map of ${unit}s`}>
        <svg viewBox={box.join(" ")} style={{ minWidth: box[2]! * 0.76, maxWidth: box[2]! * 1.15 }}>
          {edges.map((e) => (
            <path key={e.id} d={path(e.source, e.target)} className={lit(e) ? "lit" : undefined} />
          ))}
          {graph.nodes.map((n) => (
            <g
              key={n.id}
              role="button"
              tabIndex={0}
              aria-pressed={n.id === picked}
              aria-label={said(n.id)}
              transform={`translate(${n.position.x} ${n.position.y})`}
              className={stop(n.id) ? "on-route" : undefined}
              onClick={() => setPicked(n.id)}
              onFocus={() => setPicked(n.id)}
            >
              <rect width={W} height={H} rx={H / 2} />
              {stop(n.id) > 0 && (
                <>
                  <circle cx={H / 2} cy={H / 2} r={15} />
                  <text x={H / 2} y={H / 2 + 5} textAnchor="middle" className="n">
                    {stop(n.id)}
                  </text>
                </>
              )}
              <text x={stop(n.id) ? 46 : 20} y={H / 2 + 5}>
                {n.label.length > 15 ? `…${n.label.slice(-14)}` : n.label}
              </text>
            </g>
          ))}
        </svg>
      </div>
      {current && <Detail node={current} />}
    </div>
  );
}

function Detail({ node }: { node: ArchGraphNode }) {
  const names = (items: string[]) => (items.length ? items.join(", ") : "Nothing that was read");
  return (
    <div className="map-detail" aria-live="polite">
      <h3>
        <code>{said(node.id)}</code>
      </h3>
      <p>
        <Say>{node.purpose}</Say>
      </p>
      <dl>
        <dt>Relies on</dt>
        <dd>{names(node.dependencies)}</dd>
        <dt>Used by</dt>
        <dd>{names(node.usedBy)}</dd>
      </dl>
    </div>
  );
}
