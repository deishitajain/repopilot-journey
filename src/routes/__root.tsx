import {
  createRootRoute,
  Link,
  Outlet,
  useRouter,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { AnalysisProvider } from "@/lib/analysis-context";
import { Notice } from "@/components/page";

export const Route = createRootRoute({
  component: () => (
    <AnalysisProvider>
      <Outlet />
    </AnalysisProvider>
  ),
  notFoundComponent: () => (
    <Notice title="There is no page here">
      <p>The address may be old or mistyped.</p>
      <Link to="/" className="button">
        Go to the start
      </Link>
    </Notice>
  ),
  errorComponent: Failed,
});

function Failed({ error, reset }: ErrorComponentProps) {
  const router = useRouter();
  console.error(error);
  return (
    <Notice title="This page stopped working">
      <p>Try again. If it keeps happening, read the repository again from the start page.</p>
      <button
        className="button"
        onClick={() => {
          void router.invalidate();
          reset();
        }}
      >
        Try again
      </button>
      <Link to="/">Go to the start</Link>
    </Notice>
  );
}
