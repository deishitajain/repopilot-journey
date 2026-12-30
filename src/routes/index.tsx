import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { Footer, Header } from "@/components/page";
import { useAnalysisContext } from "@/lib/analysis-context";
import { EXAMPLE_STEPS, RESULTS } from "@/lib/example";
import { Say } from "@/components/steps";
import { EXAMPLE_REPO_URL, parseRepoUrl } from "@/lib/repo-url";

export const Route = createFileRoute("/")({ component: Home });

const percent = (share?: number) => (share === undefined ? "" : `${Math.round(share * 100)}%`);

function Home() {
  const { analysis } = useAnalysisContext();
  return (
    <>
      <div className="sign">
        <Header>
          <a href="#how">How it works</a>
          {analysis && <Link to="/guide">Your guide</Link>}
        </Header>
        <main className="hero wrap">
          <div>
            <h1>Understand code you didn’t write.</h1>
            <p className="lead">
              Give RepoPilot a public GitHub repository. It finds the file to start with, explains
              it in plain words, and follows the code from there.
            </p>
            <Start />
          </div>
          <Link to="/loading" search={{ repo: EXAMPLE_REPO_URL }} className="preview">
            <strong>What happens when someone creates an account?</strong>
            <ol>
              {EXAMPLE_STEPS.map((step, i) => (
                <li key={step}>
                  <span className="stop">{i + 1}</span>
                  <span>
                    <Say>{step}</Say>
                  </span>
                </li>
              ))}
            </ol>
            <small>From a guide to a small goal-tracking app. Open the whole guide.</small>
          </Link>
        </main>
      </div>

      <section id="how" className="wrap">
        <h2>How it chooses</h2>
        <ol className="how">
          <li>
            <h3>Skip the noise</h3>
            <p>Tests, generated code, images and lock files are set aside.</p>
          </li>
          <li>
            <h3>Follow the imports</h3>
            <p>It finds where the code begins and reads outwards, up to 70 files.</p>
          </li>
          <li>
            <h3>Score the files</h3>
            <p>Files score points for being relied on, and up to ten stops go on the route.</p>
          </li>
          <li>
            <h3>Look inside</h3>
            <p>
              It reads each function line by line and says what happens in plain words, from a click
              or a web address through to the database.
            </p>
          </li>
        </ol>
        <p className="intro">
          The route and the explanations come from fixed rules, so the same code always gives the
          same guide. Every stop shows how it scored, so you can disagree with it.
        </p>
        <details className="ask">
          <summary>Does it choose well? See the tests</summary>
          <div className="folded">
            <p className="intro">
              RepoPilot makes two decisions: which files to read, and in what order. Each is
              compared with alphabetical order and with chance.
            </p>
            <div className="tables">
              <div>
                <h3>Imports that touch the chosen files</h3>
                <table>
                  <thead>
                    <tr>
                      <th>Repository</th>
                      <th>Route</th>
                      <th>A to Z</th>
                      <th>Random</th>
                    </tr>
                  </thead>
                  <tbody>
                    {RESULTS.filter((r) => r.choice).map((r) => (
                      <tr key={r.name}>
                        <td className="repo">{r.name}</td>
                        <td>{percent(r.choice?.chosen)}</td>
                        <td>{percent(r.choice?.alphabetical)}</td>
                        <td>{percent(r.choice?.chance)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <p className="small">Express has too few files for the choice to mean much.</p>
              </div>
              <div>
                <h3>Files that follow one they connect to</h3>
                <table>
                  <thead>
                    <tr>
                      <th>Repository</th>
                      <th>Route</th>
                      <th>A to Z</th>
                      <th>Random</th>
                    </tr>
                  </thead>
                  <tbody>
                    {RESULTS.map((r) => (
                      <tr key={r.name}>
                        <td className="repo">{r.name}</td>
                        <td>
                          {r.order.route} of {r.order.files}
                        </td>
                        <td>{r.order.alphabetical}</td>
                        <td>{r.order.chance.toFixed(1)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            <p className="intro">
              The right files make a large difference. The order makes a small one, because
              important files are usually connected to each other anyway. These tests measure what
              RepoPilot aims for, so it has an advantage. Whether people learn faster is still an
              open question.
            </p>
          </div>
        </details>
      </section>

      <section className="wrap two">
        <div>
          <h2>Why I made it</h2>
          <p>
            During my internship I realised there was a genuine gap: a new intern can be given a
            whole repository and no idea where to begin. My first version was an n8n workflow that
            asked a language model to write the guide. This version works the route out from the
            code itself.
          </p>
        </div>
        <div>
          <h2>What it can’t do</h2>
          <ul className="plain">
            <li>Read private repositories.</li>
            <li>
              Explain every language equally well. It knows JavaScript, TypeScript, Python, Java,
              Go, Rust, C, C++ and PHP. Elsewhere it relies on names and layout.
            </li>
            <li>See connections made while a program runs, such as plugins.</li>
            <li>Tell you why the author did something. It only explains what the code does.</li>
          </ul>
        </div>
      </section>
      <Footer />
    </>
  );
}

function Start() {
  const navigate = useNavigate();
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const parsed = parseRepoUrl(url);
    if (parsed.ok) void navigate({ to: "/loading", search: { repo: parsed.url } });
    else setError(parsed.error);
  };
  return (
    <form onSubmit={submit} noValidate>
      <label htmlFor="repo">A public GitHub repository</label>
      <div>
        <input
          id="repo"
          type="url"
          value={url}
          onChange={(e) => {
            setUrl(e.target.value);
            setError("");
          }}
          maxLength={300}
          spellCheck={false}
          autoComplete="off"
          autoCapitalize="none"
          placeholder="github.com/owner/repository"
          aria-invalid={error ? true : undefined}
          aria-describedby="repo-error"
        />
        <button className="button">Plan my route</button>
      </div>
      <p id="repo-error" role="alert">
        {error}
      </p>
      <p>
        <Link to="/loading" search={{ repo: EXAMPLE_REPO_URL }}>
          Try an example
        </Link>
      </p>
    </form>
  );
}
