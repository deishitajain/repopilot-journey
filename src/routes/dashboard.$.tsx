import { createFileRoute, Navigate } from "@tanstack/react-router";

// Addresses from the first version of the site.
export const Route = createFileRoute("/dashboard/$")({
  component: () => <Navigate to="/guide" replace />,
});
