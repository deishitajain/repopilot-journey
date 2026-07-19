import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Compass,
  GitBranch,
  Layers,
  MapPinned,
  Sparkles,
  Network,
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
      <HowItWorks />
      <Principles />
      <RoadmapAndLimits />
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
      <div className="relative mx-auto flex max-w-5xl flex-col items-center px-6 pt-24 pb-32 text-center sm:pt-32 sm:pb-40">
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
          Learn any codebase.
          <br />
          <span className="inline-block mt-3 font-display italic font-normal text-gradient-accent text-4xl sm:text-5xl md:text-6xl">
           The roadmap every repository deserves.
          </span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.15, ease: "easeOut" }}
          className="mt-8 max-w-[700px] text-pretty text-base leading-relaxed text-muted-foreground sm:text-lg"
        >
          Analyze repository architecture and derive personalized
          learning paths, dependency maps and interactive guides - so
          developers understand systems instead of reading files sequentially.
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
              Generate Learning Journey
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
          <p className="mt-3 text-xs text-muted-foreground">
            Supports public GitHub repositories. No account required.
          </p>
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
    icon: Layers,
    title: "Architecture-first understanding",
    body: "See how the entire system fits together before diving into individual files.",
  },
  {
    icon: MapPinned,
    title: "Guided code navigation",
    body: "Follow a structured path through the repository instead of exploring it at random.",
  },
  {
    icon: Waypoints,
    title: "Active comprehension",
    body: "Checkpoint questions reinforce understanding as you move through the codebase.",
  },
  {
    icon: Compass,
    title: "Intelligent framework recognition",
    body: "Automatically identifies the project's stack and tailors explanations to its architecture.",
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
  { n: "01", t: "Connect Repository", d: "Point RepoPilot at any public GitHub repository." },
  { n: "02", t: "Identify System Structure", d: "Detect framework, entry points and layout — separate signal from noise." },
  { n: "03", t: "Map Architecture", d: "Model dependencies and execution flow into a navigable graph." },
  { n: "04", t: "Generate Learning Journey", d: "Derive an ordered path grounded in the architecture, not guesswork." },
  { n: "05", t: "Learn or Export", d: "Read in-app with checkpoints, or export to Markdown, PDF, Notion, Obsidian." },
];

function HowItWorks() {
  return (
    <section className="relative mx-auto max-w-6xl px-6 pt-32">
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
        <ol className="grid gap-6 md:grid-cols-5">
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
                <span className="font-mono text-sm text-cyan">{s.n}</span>
              </div>
              <h3 className="mt-5 text-[15px] font-medium tracking-tight">{s.t}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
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
          <p className="mx-auto mt-5 max-w-xl text-[15px] leading-relaxed text-muted-foreground">
            Onboard new engineers in hours, not weeks. Turn every repository into
            a guided, architectural walk-through.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Button asChild size="lg" variant="brand">
              <a href="#generate">
                Generate a journey <ArrowRight className="h-4 w-4" />
              </a>
            </Button>
            <Button asChild size="lg" variant="subtle">
              <a href="#">Read the docs</a>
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
    <section className="relative mx-auto mt-32 max-w-6xl px-6">
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-xs uppercase tracking-[0.22em] text-muted-foreground">
          Philosophy
        </p>
        <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
          Understand the system, not the file tree.
        </h2>
        <p className="mx-auto mt-5 max-w-xl text-[15px] leading-relaxed text-muted-foreground">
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
            <p className="mt-2 text-[13.5px] leading-relaxed text-muted-foreground">{p.body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
