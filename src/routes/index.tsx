import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  FileCode2,
  GitBranch,
  GitFork,
  Layers,
  ListChecks,
  Network,
  Route as RouteIcon,
  Search,
  Sparkles,
  Waypoints,
} from "lucide-react";
import { AuroraBackground } from "@/components/aurora-background";
import { SiteNavbar } from "@/components/site-navbar";
import { SiteFooter } from "@/components/site-footer";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/")({
  component: LandingPage,
});

function LandingPage() {
  return (
    <div className="relative min-h-screen overflow-x-clip bg-background text-foreground">
      <SiteNavbar />
      <Hero />
      <Features />
      <HowItWorks />
      <RoadmapPreview />
      <Stats />
      <TrustFor />
      <Philosophy />
      <CTA />
      <SiteFooter />
    </div>
  );
}

function Hero() {
  const navigate = useNavigate();
  const [url, setUrl] = useState("");

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const repo = url.trim() || "https://github.com/facebook/react";
    navigate({ to: "/loading", search: { repo } });
  };

  return (
    <section className="relative">
      <AuroraBackground />
      <div id="top" className="relative mx-auto flex max-w-5xl flex-col items-center px-6 pt-24 pb-32 text-center sm:pt-32 sm:pb-40">
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3.5 py-1.5 text-xs text-muted-foreground backdrop-blur-md"
        >
          <Sparkles className="h-3.5 w-3.5 text-violet" />
          Repository intelligence for any public GitHub repo
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.05, ease: "easeOut" }}
          className="mt-8 max-w-4xl text-balance text-5xl font-semibold leading-[1.02] tracking-tight text-gradient sm:text-6xl md:text-7xl"
        >
          The roadmap
          <br />
          <span className="inline-block mt-3 font-display italic font-normal text-gradient-accent text-4xl sm:text-5xl md:text-6xl">
            every repository deserves.
          </span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.15, ease: "easeOut" }}
          className="mt-8 max-w-[620px] text-pretty text-[15px] leading-[1.7] text-muted-foreground sm:text-[17px]"
        >
          Stop jumping between dozens of files trying to understand unfamiliar
          systems. RepoPilot analyzes a repository, identifies what actually
          matters, and builds a structured learning journey that explains the
          codebase in the order a developer should learn it.
        </motion.p>

        <motion.form
          onSubmit={onSubmit}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.25, ease: "easeOut" }}
          className="mt-12 w-full max-w-2xl"
          id="generate"
        >
          <div className="group relative flex flex-col gap-2 rounded-2xl border border-white/10 bg-card/60 p-2 backdrop-blur-xl transition-shadow focus-within:shadow-[0_0_0_1px_var(--ring),0_20px_60px_-20px_oklch(0.5_0.2_285/0.35)] sm:flex-row sm:items-center sm:pl-5">
            <div className="flex flex-1 items-center gap-3">
              <GitBranch className="h-4 w-4 shrink-0 text-muted-foreground" />
              <input
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://github.com/facebook/react"
                className="h-12 w-full bg-transparent text-[15px] text-foreground placeholder:text-muted-foreground/70 focus:outline-none"
              />
            </div>
            <Button type="submit" size="lg" variant="brand" className="h-12">
              Generate Roadmap
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-3 text-xs text-muted-foreground">
            <span>Supports public GitHub repositories. No account required.</span>
            <span className="text-white/20">·</span>
            <a href="#preview" className="text-foreground/80 transition-colors hover:text-foreground">
              Explore Demo →
            </a>
          </div>
        </motion.form>

        {/* Trust row */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.5 }}
          className="mt-16 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-xs text-muted-foreground"
        >
          <span className="uppercase tracking-[0.18em]">Understands</span>
          {["React", "Next.js", "Node", "Django", "Spring Boot", "Rust"].map((f) => (
            <span key={f} className="font-mono text-[13px] text-foreground/70">
              {f}
            </span>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

const FEATURES = [
  {
    icon: RouteIcon,
    title: "Guided Learning Journey",
    body: "Instead of showing hundreds of files, follow a structured path from the project's entry point to its core architecture.",
  },
  {
    icon: Search,
    title: "Repository Intelligence",
    body: "Automatically identifies the files, folders and systems that matter most before you start reading code.",
  },
  {
    icon: Network,
    title: "Dependency Maps",
    body: "Visualize how important modules connect, making unfamiliar architectures easier to understand.",
  },
  {
    icon: ListChecks,
    title: "Interactive Checkpoints",
    body: "Test understanding after every learning stage to reinforce architectural knowledge instead of passive reading.",
  },
];

function Features() {
  return (
    <section className="relative mx-auto max-w-6xl px-6 pt-8">
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-xs uppercase tracking-[0.22em] text-muted-foreground">
          Built for engineers
        </p>
        <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
          The calm way to onboard onto any codebase.
        </h2>
      </div>

      <div className="mt-14 grid gap-4 sm:grid-cols-2">
        {FEATURES.map((f, i) => (
          <motion.div
            key={f.title}
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.5, delay: i * 0.06, ease: "easeOut" }}
            whileHover={{ y: -3 }}
            className="group relative overflow-hidden rounded-2xl surface-elevated p-7"
          >
            <div
              aria-hidden
              className="absolute inset-x-0 top-0 h-px opacity-70"
              style={{ background: "var(--gradient-accent)" }}
            />
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03]">
              <f.icon className="h-5 w-5 text-violet" />
            </div>
            <h3 className="mt-6 text-lg font-medium tracking-tight">{f.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{f.body}</p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

const STEPS = [
  { n: "01", icon: GitBranch, t: "Connect", d: "Paste any public GitHub repository." },
  { n: "02", icon: Search, t: "Analyze", d: "RepoPilot analyzes the project structure, framework, entry points, dependencies and important files." },
  { n: "03", icon: RouteIcon, t: "Roadmap", d: "Receive a structured learning roadmap, organized into progressive learning stages." },
  { n: "04", icon: ListChecks, t: "Learn", d: "Learn the architecture through guided explanations, dependency maps and checkpoints." },
];

function HowItWorks() {
  return (
    <section id="how-it-works" className="relative mx-auto max-w-6xl px-6 pt-32">
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-xs uppercase tracking-[0.22em] text-muted-foreground">
          How it works
        </p>
        <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
          From URL to understanding, in five deliberate steps.
        </h2>
      </div>

      <div className="relative mt-16">
        {/* connecting line */}
        <div
          aria-hidden
          className="pointer-events-none absolute top-8 left-4 right-4 hidden h-px md:block"
          style={{
            background:
              "linear-gradient(to right, transparent, oklch(1 0 0 / 0.14), transparent)",
          }}
        />
        <ol className="grid gap-6 md:grid-cols-4">
          {STEPS.map((s, i) => (
            <motion.li
              key={s.n}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.5, delay: i * 0.08 }}
              className="relative"
            >
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-white/10 bg-card/60 backdrop-blur-md">
                <s.icon className="h-5 w-5 text-cyan" />
              </div>
              <p className="mt-5 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                Step {s.n}
              </p>
              <h3 className="mt-1.5 text-[15px] font-medium tracking-tight">{s.t}</h3>
              <p className="mt-1.5 text-[13.5px] leading-[1.7] text-muted-foreground">
                {s.d}
              </p>
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function CTA() {
  return (
    <section className="relative mx-auto mt-32 max-w-5xl px-6">
      <div className="relative overflow-hidden rounded-3xl border border-white/10 p-12 text-center sm:p-16">
        <div
          aria-hidden
          className="absolute inset-0 opacity-70"
          style={{ background: "var(--gradient-hero)" }}
        />
        <div className="relative">
          <h2 className="text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
            Give your team a map of the system,
            <br />
            <span className="font-display italic text-gradient-accent">
              not another folder to open.
            </span>
          </h2>
          <p className="mx-auto mt-5 max-w-lg text-[15px] leading-[1.7] text-muted-foreground">
            Onboard new engineers in hours, not weeks. Turn every repository into
            a guided, architectural walk-through.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Button asChild size="lg" variant="brand">
              <a href="#generate">
                Generate Roadmap <ArrowRight className="h-4 w-4" />
              </a>
            </Button>
            <Button asChild size="lg" variant="subtle">
              <a href="#preview">Explore Demo</a>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}

const PILLARS = [
  { icon: Compass, title: "Architectural entry points", body: "The files a system actually starts from — not whatever appears first alphabetically." },
  { icon: Network, title: "Dependency relationships", body: "How modules import, extend and depend on one another across the tree." },
  { icon: Waypoints, title: "Execution flow", body: "The path a request, render or job takes as it moves through the system." },
  { icon: Layers, title: "Foundational abstractions", body: "The core primitives everything else is built on — read these first, understand the rest faster." },
];

function Philosophy() {
  return (
    <section id="vision" className="relative mx-auto mt-32 max-w-6xl px-6">
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-xs uppercase tracking-[0.22em] text-muted-foreground">
          Vision
        </p>
        <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
          Understand the system, not the file tree.
        </h2>
        <p className="mx-auto mt-5 max-w-lg text-[15px] leading-[1.7] text-muted-foreground">
          RepoPilot identifies architectural entry points, dependency
          relationships, execution flow and foundational abstractions — so
          developers understand how a codebase works instead of reading files
          in the order they happen to appear.
        </p>
      </div>
      <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {PILLARS.map((p) => (
          <div key={p.title} className="rounded-2xl surface-elevated p-6">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03]">
              <p.icon className="h-4 w-4 text-cyan" />
            </div>
            <h3 className="mt-5 text-[15px] font-medium tracking-tight">{p.title}</h3>
            <p className="mt-2 text-[13.5px] leading-[1.7] text-muted-foreground">{p.body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

const STAGES = [
  {
    n: "01",
    title: "Understanding the Foundation",
    time: "18 minutes",
    files: ["README.md", "package.json", "src/main.ts"],
    learn: ["Project purpose", "Entry point", "Framework", "Build process"],
    checkpoint: "What initializes the application?",
  },
  {
    n: "02",
    title: "Core Architecture",
    time: "25 minutes",
    files: ["router.ts", "app.ts", "services/", "controllers/"],
    learn: ["Request flow", "Business logic", "Folder responsibilities"],
    checkpoint: "Which layer owns business logic?",
  },
  {
    n: "03",
    title: "Data & Persistence",
    time: "22 minutes",
    files: ["db/schema.ts", "repositories/", "migrations/"],
    learn: ["Schema shape", "Repository pattern", "Migration flow"],
    checkpoint: "Where does write validation happen?",
  },
];

function RoadmapPreview() {
  return (
    <section id="preview" className="relative mx-auto mt-32 max-w-6xl px-6">
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-xs uppercase tracking-[0.22em] text-muted-foreground">
          Preview
        </p>
        <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
          A structured curriculum, not documentation.
        </h2>
        <p className="mx-auto mt-5 max-w-lg text-[15px] leading-[1.7] text-muted-foreground">
          An example roadmap generated for a typical service-oriented backend.
        </p>
      </div>

      <div className="mt-14 overflow-hidden rounded-3xl surface-elevated">
        <div className="flex items-center justify-between border-b border-white/5 px-6 py-3">
          <div className="flex items-center gap-2 font-mono text-[12px] text-muted-foreground">
            <GitBranch className="h-3.5 w-3.5" />
            example-org / commerce-api
          </div>
          <p className="hidden font-mono text-[11px] text-muted-foreground sm:block">
            roadmap.md
          </p>
        </div>

        <ol className="divide-y divide-white/5">
          {STAGES.map((s, i) => (
            <motion.li
              key={s.n}
              initial={{ opacity: 0, y: 8 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.5, delay: i * 0.05 }}
              className="grid gap-8 p-8 md:grid-cols-[220px_1fr] md:p-10"
            >
              <div>
                <p className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                  Stage {s.n}
                </p>
                <h3 className="mt-2 text-[17px] font-medium tracking-tight">
                  {s.title}
                </h3>
                <p className="mt-3 text-[12.5px] text-muted-foreground">
                  Estimated time
                </p>
                <p className="font-mono text-[13px] text-foreground/80">{s.time}</p>
              </div>

              <div className="grid gap-8 sm:grid-cols-3">
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-muted-foreground">
                    Files
                  </p>
                  <ul className="mt-3 space-y-1.5">
                    {s.files.map((f) => (
                      <li
                        key={f}
                        className="flex items-center gap-2 font-mono text-[12.5px] text-foreground/85"
                      >
                        <FileCode2 className="h-3.5 w-3.5 text-muted-foreground" />
                        {f}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-muted-foreground">
                    Learn
                  </p>
                  <ul className="mt-3 space-y-1.5 text-[13px] text-foreground/85">
                    {s.learn.map((l) => (
                      <li key={l} className="leading-[1.6]">
                        <span className="text-muted-foreground">·</span> {l}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-muted-foreground">
                    Checkpoint
                  </p>
                  <div className="mt-3 rounded-xl border border-white/10 bg-white/[0.02] p-3">
                    <div className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cyan" />
                      <p className="text-[13px] leading-[1.6] text-foreground/85">
                        {s.checkpoint}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </motion.li>
          ))}
        </ol>

        <div className="border-t border-white/5 px-8 py-5 text-center">
          <p className="font-mono text-[12px] text-muted-foreground">
            Continue through 7 more stages →
          </p>
        </div>
      </div>
    </section>
  );
}

const METRICS = [
  { label: "Projects supported", value: "Any public GitHub repository" },
  { label: "Learning order", value: "Automatically prioritized" },
  { label: "Framework detection", value: "React · Next.js · Node · Python · Java · Go" },
  { label: "Output", value: "Structured developer roadmap" },
];

function Stats() {
  return (
    <section className="relative mx-auto mt-32 max-w-6xl px-6">
      <div className="grid gap-px overflow-hidden rounded-3xl border border-white/5 bg-white/5 sm:grid-cols-2 lg:grid-cols-4">
        {METRICS.map((m) => (
          <div key={m.label} className="bg-card px-6 py-7">
            <p className="text-[11px] uppercase tracking-wider text-muted-foreground">
              {m.label}
            </p>
            <p className="mt-3 text-[15px] leading-[1.5] text-foreground">
              {m.value}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}

const AUDIENCES = [
  "New team members",
  "Contributors",
  "Engineering interns",
  "Platform teams",
  "Developers exploring open source",
];

function TrustFor() {
  return (
    <section className="relative mx-auto mt-24 max-w-4xl px-6 text-center">
      <p className="text-xs uppercase tracking-[0.22em] text-muted-foreground">
        Designed for
      </p>
      <ul className="mt-6 flex flex-wrap items-center justify-center gap-x-3 gap-y-2">
        {AUDIENCES.map((a, i) => (
          <li key={a} className="flex items-center gap-3">
            <span className="text-[15px] text-foreground/85">{a}</span>
            {i < AUDIENCES.length - 1 && (
              <span className="text-white/15">·</span>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
