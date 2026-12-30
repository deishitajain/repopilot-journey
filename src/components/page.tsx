import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";

export function Header({ children }: { children?: ReactNode }) {
  return (
    <header className="top wrap">
      <Link to="/" className="logo">
        <svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true">
          <path d="M10 3v26M10 16h7a5 5 0 0 1 5 5v8" />
          <circle cx="10" cy="16" r="4.5" />
        </svg>
        RepoPilot
      </Link>
      <nav>{children}</nav>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="foot">
      <div className="wrap">
        <p>
          Made by <a href="https://github.com/deishitajain">Deishita Jain</a>.
        </p>
        <p>Repositories are read in your browser. Nothing is sent to a server of ours.</p>
      </div>
    </footer>
  );
}

export function Notice({ title, children }: { title: string; children: ReactNode }) {
  return (
    <>
      <div className="sign">
        <Header />
      </div>
      <main className="notice wrap">
        <h1>{title}</h1>
        {children}
      </main>
    </>
  );
}
