import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useRef, useState, type FormEvent } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Compass, GitBranch, Layers, Sparkles, Network, Waypoints } from "lucide-react";
import { AuroraBackground } from "@/components/aurora-background";
import { SiteNavbar } from "@/components/site-navbar";
import { SiteFooter } from "@/components/site-footer";
import { Button } from "@/components/ui/button";
import { parseRepoUrl, DEFAULT_REPO_URL, EXAMPLE_REPO_URL } from "@/lib/repo-url";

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
  const [error, setError] = useState<string | null>(null);
  const lastSubmit = useRef(0);
  const SUBMIT_COOLDOWN_MS = 2000;

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    // Client-side throttle: prevents accidental/scripted request floods.
    const now = Date.now();
    if (now - lastSubmit.current < SUBMIT_COOLDOWN_MS) {
      setError("Please wait a moment before trying again.");
      return;
    }
    const input = url.trim();
    if (!input) {
      lastSubmit.current = now;
      setError(null);
      navigate({ to: "/loading", search: { repo: DEFAULT_REPO_URL } });
      return;
    }
    const parsed = parseRepoUrl(input);
    if (!parsed.ok) {
      setError(parsed.error);
      return;
    }
    lastSubmit.current = now;
    setError(null);
    navigate({ to: "/loading", search: { repo: parsed.url } });
  };

  return (
    <section id="hero" className="relative">
      <AuroraBackground />
      <div className="relative mx-auto flex max-w-5xl flex-col items-center px-6 pt-24 pb-32 text-center sm:pt-32 sm:pb-40">
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3.5 py-1.5 text-xs text-muted-foreground backdrop-blur-md"
        >
          <Sparkles className="h-3.5 w-3.5 text-cyan/80" />
          Built for exploring unfamiliar codebases.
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
          RepoPilot reads a public repository, follows its imports, and turns it into a reading
          order with a reason for every file.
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
                onChange={(e) => {
                  setUrl(e.target.value);
                  if (error) setError(null);
                }}
                maxLength={300}
                spellCheck={false}
                autoComplete="off"
                inputMode="url"
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? "repo-url-error" : undefined}
                placeholder="https://github.com/facebook/react"
                className="h-12 w-full bg-transparent text-[15px] text-foreground placeholder:text-muted-foreground/70 focus:outline-none"
              />
            </div>
            <Button type="submit" size="lg" variant="brand" className="h-12">
              Generate Learning Journey
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
          {error && (
            <p id="repo-url-error" role="alert" className="mt-3 text-xs text-destructive">
              {error}
            </p>
          )}
          <p className="mt-3 text-xs text-muted-foreground">
            Supports public GitHub repositories. No account required.
          </p>
          <Button asChild variant="outline" className="mt-6">
            <Link to="/loading" search={{ repo: EXAMPLE_REPO_URL }}>
              Try an example
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
          <p className="mt-3 text-xs text-muted-foreground">
            Opens a guide to Click, a Python library for command-line tools.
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
          {["TypeScript", "JavaScript", "Python", "Go", "Rust", "Java"].map((f) => (
            <span key={f} className="font-mono text-[13px] text-foreground/70">
              {f}
            </span>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

const STEPS = [
  { n: "01", t: "Connect Repository", d: "Point RepoPilot at any public GitHub repository." },
  {
    n: "02",
    t: "Identify System Structure",
    d: "Set aside tests, generated files and assets, then find the entry points.",
  },
  {
    n: "03",
    t: "Map Architecture",
    d: "Follow imports from file to file to see what depends on what.",
  },
  {
    n: "04",
    t: "Generate Learning Journey",
    d: "Put the most important files in an order where each explains the next.",
  },
  {
    n: "05",
    t: "Learn or Export",
    d: "Read in the app with checkpoints, or take the guide with you as Markdown or PDF.",
  },
];

function HowItWorks() {
  return (
    <section id="how-it-works" className="relative mx-auto max-w-6xl px-6 pt-20 sm:pt-24">
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-xs uppercase tracking-[0.22em] text-muted-foreground">How it works</p>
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
            background: "linear-gradient(to right, transparent, oklch(1 0 0 / 0.14), transparent)",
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
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{s.d}</p>
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function CTA() {
  return (
    <section className="relative mx-auto mt-24 max-w-5xl px-6">
      <div className="relative overflow-hidden rounded-3xl border border-white/10 p-12 text-center sm:p-16">
        <div
          aria-hidden
          className="absolute inset-0 opacity-70"
          style={{ background: "var(--gradient-hero)" }}
        />
        <div className="relative">
          <h2 className="text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
            Explore a repository,
            <br />
            <span className="font-display italic text-gradient-accent">see it as a system.</span>
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-[15px] leading-relaxed text-muted-foreground">
            Point RepoPilot at any public GitHub repo and get an architectural walk-through in
            minutes.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Button asChild size="lg" variant="brand">
              <a href="#generate">
                Explore a repository <ArrowRight className="h-4 w-4" />
              </a>
            </Button>
            <Button asChild size="lg" variant="subtle">
              <a href="#how-it-works">How it works</a>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}

const PRINCIPLES = [
  {
    icon: Compass,
    title: "Start from entry points",
    why: "Codebases are graphs, not folders. The file that boots the system tells you more than the one that sorts first alphabetically.",
    how: "RepoPilot checks the package files and common conventions to find where the code begins, and starts the reading order there.",
  },
  {
    icon: Network,
    title: "Follow dependencies, not directories",
    why: "How modules import and extend one another reveals intent that a directory listing never will.",
    how: "It reads the imports and uses them to decide what comes next, so each file is introduced by one you already know.",
  },
  {
    icon: Waypoints,
    title: "Trace execution flow",
    why: "A request, render or job cuts through many files. Reading them individually rarely explains what the system does.",
    how: "RepoPilot follows one line of imports from the entry point into the core, so you can see how the pieces hand over to each other.",
  },
  {
    icon: Layers,
    title: "Ground learning in abstractions",
    why: "Every codebase has a handful of primitives everything else is built on. Miss them and the rest reads like noise.",
    how: "It finds the names that other files use most, explains them in the authors' own comments, and checks your understanding as you go.",
  },
];

function Principles() {
  return (
    <section id="principles" className="relative mx-auto mt-24 max-w-6xl px-6">
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-xs uppercase tracking-[0.22em] text-muted-foreground">Principles</p>
        <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
          Built on four fundamentals.
        </h2>
        <p className="mx-auto mt-4 max-w-lg text-[15px] leading-relaxed text-muted-foreground">
          The rules that decide what RepoPilot shows you, in what order, and why.
        </p>
      </div>
      <div className="mt-12 grid gap-4 sm:grid-cols-2">
        {PRINCIPLES.map((p, i) => (
          <motion.div
            key={p.title}
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.5, delay: i * 0.05 }}
            className="relative overflow-hidden rounded-2xl surface-elevated p-7"
          >
            <div
              aria-hidden
              className="absolute inset-x-0 top-0 h-px opacity-70"
              style={{ background: "var(--gradient-accent)" }}
            />
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-cyan/30 bg-cyan/5">
                <p.icon className="h-4 w-4 text-cyan" />
              </div>
              <h3 className="text-[15px] font-medium tracking-tight">{p.title}</h3>
            </div>
            <p className="mt-5 text-[13.5px] leading-relaxed text-muted-foreground">{p.why}</p>
            <div className="mt-4 border-t border-white/5 pt-4">
              <p className="text-[11px] uppercase tracking-[0.18em] font-medium text-cyan/80">
                In RepoPilot
              </p>
              <p className="mt-1.5 text-[13.5px] leading-relaxed text-foreground/85">{p.how}</p>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

const LIMITS = [
  "Imports can be followed in JavaScript, TypeScript, Python, Go, Rust and Java. Other languages are ordered by file name and size.",
  "Up to 70 source files are read for each repository, starting from the entry points. Large projects are only partly covered.",
  "Public GitHub repositories only, with a limit of about 30 analyses an hour for each network.",
  "The guide is worked out from the code itself. It doesn't yet explain ideas in its own words.",
];

const ROADMAP = [
  {
    when: "Now",
    what: "Real repositories, reading order, architecture map, checkpoints, saved progress and exports.",
  },
  {
    when: "Next",
    what: "Written explanations from a language model, and guides shaped by a learning goal.",
  },
  {
    when: "Later",
    what: "Private repositories, more languages, and deeper coverage of very large projects.",
  },
];

function RoadmapAndLimits() {
  return (
    <section className="relative mx-auto mt-24 max-w-6xl px-6">
      <div className="grid gap-4 lg:grid-cols-[1fr_1.35fr]">
        <div className="rounded-2xl surface-elevated p-7">
          <p className="text-xs uppercase tracking-[0.22em] text-muted-foreground">Where we are</p>
          <h3 className="mt-3 text-xl font-medium tracking-tight">Current limitations</h3>
          <p className="mt-2 text-[13.5px] leading-relaxed text-muted-foreground">
            RepoPilot is early. Here's what it does not do yet, so you can decide whether it fits
            your codebase today.
          </p>
          <ul className="mt-5 space-y-3">
            {LIMITS.map((l) => (
              <li key={l} className="flex gap-3 text-[13.5px] leading-relaxed text-foreground/85">
                <span
                  aria-hidden
                  className="mt-2 h-1 w-1 shrink-0 rounded-full bg-muted-foreground/60"
                />
                <span>{l}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-2xl surface-elevated p-7">
          <p className="text-xs uppercase tracking-[0.22em] text-muted-foreground">
            Where we're going
          </p>
          <h3 className="mt-3 text-xl font-medium tracking-tight">Roadmap</h3>
          <ol className="mt-5 space-y-4">
            {ROADMAP.map((r) => (
              <li key={r.when} className="grid grid-cols-[80px_1fr] items-baseline gap-4">
                <span className="font-mono text-[12px] uppercase tracking-[0.18em] text-cyan">
                  {r.when}
                </span>
                <span className="text-[13.5px] leading-relaxed text-foreground/85">{r.what}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
