import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Github } from "lucide-react";
import { BrandMark } from "./brand-mark";

export function SiteNavbar() {
  return (
    <header className="sticky top-0 z-40 w-full">
      <div className="mx-auto mt-4 flex max-w-6xl items-center justify-between rounded-full glass px-3 py-2 pl-5 sm:px-4">
        <Link to="/" className="flex items-center gap-2.5">
          <BrandMark className="h-6 w-6" />
          <span className="text-[15px] font-semibold tracking-tight">RepoPilot</span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {[
            { href: "#top", label: "Home" },
            { href: "#how-it-works", label: "How it Works" },
            { href: "#preview", label: "Preview" },
            { href: "#vision", label: "Vision" },
            { href: "https://github.com", label: "GitHub" },
          ].map((l) => (
            <a
              key={l.label}
              href={l.href}
              className="rounded-full px-3.5 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-white/5 hover:text-foreground"
            >
              {l.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <a
            href="https://github.com"
            className="hidden rounded-full p-2 text-muted-foreground transition-colors hover:bg-white/5 hover:text-foreground sm:inline-flex"
            aria-label="GitHub"
          >
            <Github className="h-4 w-4" />
          </a>
          <Button asChild size="sm" variant="brand">
            <Link to="/dashboard">Generate Roadmap</Link>
          </Button>
        </div>
      </div>
    </header>
  );
}