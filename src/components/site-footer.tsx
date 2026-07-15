import { BrandMark } from "./brand-mark";

export function SiteFooter() {
  return (
    <footer className="border-t border-white/5 mt-24">
      <div className="mx-auto max-w-6xl px-6 py-12">
        <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
          <div className="max-w-sm">
            <div className="flex items-center gap-2.5">
              <BrandMark className="h-6 w-6" />
              <span className="text-[15px] font-semibold tracking-tight">RepoPilot</span>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
              A calm, architectural way to learn any codebase — built for engineers
              who want to understand systems, not scroll files.
            </p>
          </div>

          <nav className="grid grid-cols-2 gap-x-14 gap-y-3 text-sm sm:grid-cols-4">
            {[
              ["Documentation", "#"],
              ["Privacy", "#"],
              ["GitHub", "https://github.com"],
              ["Contact", "mailto:hello@repopilot.dev"],
            ].map(([label, href]) => (
              <a
                key={label}
                href={href}
                className="text-muted-foreground transition-colors hover:text-foreground"
              >
                {label}
              </a>
            ))}
          </nav>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-white/5 pt-6 text-xs text-muted-foreground md:flex-row md:items-center">
          <p>© {new Date().getFullYear()} RepoPilot. Built for engineers.</p>
          <p className="font-mono">v0.1 · Learning journeys for any repository.</p>
        </div>
      </div>
    </footer>
  );
}