import { createFileRoute } from "@tanstack/react-router";
import {
  ReactFlow,
  Background,
  Controls,
  type Node,
  type Edge,
  Handle,
  Position,
  BackgroundVariant,
} from "@xyflow/react";
import { useState, type ReactNode } from "react";
import { PageHeader } from "./dashboard.index";

type NodeKind = "readme" | "config" | "core" | "utils" | "api" | "component";

const KIND_COLORS: Record<NodeKind, { dot: string; ring: string; label: string }> = {
  readme: { dot: "oklch(0.82 0.09 210)", ring: "oklch(0.82 0.09 210 / 0.4)", label: "README" },
  config: { dot: "oklch(0.7 0.11 200)", ring: "oklch(0.7 0.11 200 / 0.4)", label: "Config" },
  core: { dot: "oklch(0.72 0.17 290)", ring: "oklch(0.72 0.17 290 / 0.4)", label: "Core" },
  utils: { dot: "oklch(0.66 0.12 275)", ring: "oklch(0.66 0.12 275 / 0.4)", label: "Utilities" },
  api: { dot: "oklch(0.7 0.14 245)", ring: "oklch(0.7 0.14 245 / 0.4)", label: "API" },
  component: { dot: "oklch(0.78 0.1 260)", ring: "oklch(0.78 0.1 260 / 0.4)", label: "Component" },
};

interface NodeMeta extends Record<string, unknown> {
  label: string;
  kind: NodeKind;
  purpose: string;
  dependencies: string[];
  usedBy: string[];
  complexity: "Low" | "Medium" | "High";
}

function FileNode({ data }: { data: NodeMeta }) {
  const c = KIND_COLORS[data.kind];
  return (
    <div
      className="rounded-xl border bg-card/90 px-3.5 py-2.5 text-left shadow-[0_10px_30px_-15px_rgba(0,0,0,0.7)] backdrop-blur-md"
      style={{ borderColor: c.ring }}
    >
      <Handle type="target" position={Position.Left} className="!bg-transparent !border-0" />
      <div className="flex items-center gap-2">
        <span
          className="h-1.5 w-1.5 rounded-full"
          style={{ background: c.dot, boxShadow: `0 0 12px ${c.dot}` }}
        />
        <span className="font-mono text-[12px] text-foreground">{data.label}</span>
      </div>
      <p className="mt-1 text-[10px] uppercase tracking-wider text-muted-foreground">
        {c.label}
      </p>
      <Handle type="source" position={Position.Right} className="!bg-transparent !border-0" />
    </div>
  );
}

const nodeTypes = { file: FileNode };

const NODES: Node<NodeMeta>[] = [
  { id: "readme", type: "file", position: { x: 0, y: 0 }, data: { label: "README.md", kind: "readme", purpose: "Project overview and philosophy.", dependencies: [], usedBy: ["package.json"], complexity: "Low" } },
  { id: "pkg", type: "file", position: { x: 260, y: -80 }, data: { label: "package.json", kind: "config", purpose: "Workspace and dependencies.", dependencies: ["README.md"], usedBy: ["React.js", "Reconciler"], complexity: "Low" } },
  { id: "react", type: "file", position: { x: 540, y: 0 }, data: { label: "React.js", kind: "core", purpose: "Public React surface.", dependencies: ["ReactHooks.js"], usedBy: ["ReactDOM"], complexity: "Medium" } },
  { id: "hooks", type: "file", position: { x: 540, y: 140 }, data: { label: "ReactHooks.js", kind: "core", purpose: "Public hooks API.", dependencies: ["Reconciler"], usedBy: ["React.js"], complexity: "Medium" } },
  { id: "reconciler", type: "file", position: { x: 820, y: -60 }, data: { label: "ReactFiberWorkLoop.js", kind: "core", purpose: "Schedules and commits work.", dependencies: ["ReactFiber.js"], usedBy: ["ReactDOM"], complexity: "High" } },
  { id: "fiber", type: "file", position: { x: 820, y: 140 }, data: { label: "ReactFiber.js", kind: "core", purpose: "Fiber data structure.", dependencies: [], usedBy: ["WorkLoop", "BeginWork"], complexity: "High" } },
  { id: "dom", type: "file", position: { x: 1120, y: 40 }, data: { label: "ReactDOMRoot.js", kind: "api", purpose: "Mounts a React tree into the DOM.", dependencies: ["Reconciler"], usedBy: ["Applications"], complexity: "Medium" } },
  { id: "scheduler", type: "file", position: { x: 820, y: -220 }, data: { label: "scheduler/", kind: "utils", purpose: "Priority-based task scheduling.", dependencies: [], usedBy: ["WorkLoop"], complexity: "Medium" } },
  { id: "shared", type: "file", position: { x: 260, y: 140 }, data: { label: "shared/", kind: "utils", purpose: "Shared feature flags and constants.", dependencies: [], usedBy: ["React.js", "Reconciler"], complexity: "Low" } },
];

const EDGES: Edge[] = [
  { id: "e1", source: "readme", target: "pkg" },
  { id: "e2", source: "pkg", target: "react" },
  { id: "e3", source: "react", target: "hooks" },
  { id: "e4", source: "hooks", target: "reconciler" },
  { id: "e5", source: "reconciler", target: "fiber" },
  { id: "e6", source: "reconciler", target: "dom" },
  { id: "e7", source: "scheduler", target: "reconciler" },
  { id: "e8", source: "shared", target: "react" },
  { id: "e9", source: "shared", target: "reconciler" },
].map((e) => ({
  ...e,
  animated: false,
  style: { stroke: "oklch(1 0 0 / 0.18)", strokeWidth: 1 },
}));

export const Route = createFileRoute("/dashboard/architecture")({
  component: ArchitecturePage,
});

function ArchitecturePage() {
  const [selected, setSelected] = useState<NodeMeta | null>(NODES[4].data);

  return (
    <div className="mx-auto max-w-7xl px-6 py-10 md:px-10 md:py-14">
      <PageHeader
        eyebrow="Architecture"
        title="How the pieces connect"
        subtitle="Hover a node to see its role. Nodes are colored by concern."
      />

      <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
        <div className="relative h-[560px] overflow-hidden rounded-2xl border border-white/10 bg-card/50 backdrop-blur-md">
          <ReactFlow
            nodes={NODES}
            edges={EDGES}
            nodeTypes={nodeTypes}
            fitView
            fitViewOptions={{ padding: 0.25 }}
            proOptions={{ hideAttribution: true }}
            onNodeMouseEnter={(_, n) => setSelected(n.data as NodeMeta)}
            nodesDraggable={false}
            nodesConnectable={false}
            elementsSelectable
          >
            <Background
              variant={BackgroundVariant.Dots}
              gap={24}
              size={1}
              color="oklch(1 0 0 / 0.08)"
            />
            <Controls
              showInteractive={false}
              className="!rounded-lg !border-white/10 !bg-card/80 !text-foreground"
            />
          </ReactFlow>
        </div>

        <aside className="rounded-2xl surface-elevated p-6">
          <p className="text-xs uppercase tracking-[0.22em] text-muted-foreground">
            Inspector
          </p>
          {selected ? (
            <>
              <p className="mt-3 font-mono text-sm text-foreground">
                {selected.label}
              </p>
              <span
                className="mt-2 inline-block rounded-full border border-white/10 px-2 py-0.5 text-[11px]"
                style={{ color: KIND_COLORS[selected.kind].dot }}
              >
                {KIND_COLORS[selected.kind].label}
              </span>

              <Section label="Purpose">{selected.purpose}</Section>
              <Section label="Dependencies">
                {selected.dependencies.length ? selected.dependencies.join(", ") : "None"}
              </Section>
              <Section label="Used by">
                {selected.usedBy.length ? selected.usedBy.join(", ") : "None"}
              </Section>
              <Section label="Complexity">{selected.complexity}</Section>
            </>
          ) : (
            <p className="mt-3 text-sm text-muted-foreground">
              Hover a node to inspect it.
            </p>
          )}

          <div className="mt-8">
            <p className="text-xs uppercase tracking-[0.22em] text-muted-foreground">
              Legend
            </p>
            <ul className="mt-3 space-y-2">
              {(Object.keys(KIND_COLORS) as NodeKind[]).map((k) => (
                <li key={k} className="flex items-center gap-2 text-xs text-muted-foreground">
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ background: KIND_COLORS[k].dot }}
                  />
                  {KIND_COLORS[k].label}
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}

function Section({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="mt-5">
      <p className="text-[11px] uppercase tracking-wider text-muted-foreground">
        {label}
      </p>
      <p className="mt-1 text-sm text-foreground">{children}</p>
    </div>
  );
}