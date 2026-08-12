import { BrandMark } from "./brand-mark";

const LINKS: Array<[string, string]> = [
  ["Documentation", "#"],
  ["Privacy", "#"],
  ["GitHub", "https://github.com"],
  ["Contact", "mailto:hello@repopilot.dev"],
];

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-white/5">
      <div className="mx-auto max-w-6xl px-6 py-12">
        <div className="flex flex-col gap-10 md:flex-row md:items-start md:justify-between md:gap-12">
          <div className="min-w-0 md:max-w-sm">
            <div className="flex items-center gap-2.5">
              <BrandMark className="h-6 w-6 shrink-0" />
              <span className="text-[15px] font-semibold tracking-tight">RepoPilot</span>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
              A calm, architectural way to learn any codebase — built for
              engineers who want to understand systems, not scroll files.
            </p>
          </div>

          <nav
            aria-label="Footer"
            className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm xs:gap-x-10 sm:flex sm:flex-wrap sm:items-center sm:justify-start sm:gap-x-8 md:justify-end md:gap-x-10"
          >
            {LINKS.map(([label, href]) => (
              <a
                key={label}
                href={href}
                {...(href.startsWith("http")
                  ? { target: "_blank", rel: "noopener noreferrer" }
                  : {})}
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