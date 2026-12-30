import { createFileRoute, Outlet } from "@tanstack/react-router";
import { DashboardSidebar } from "@/components/dashboard-sidebar";
import { NeedsGuide } from "@/components/needs-guide";

export const Route = createFileRoute("/dashboard")({
  component: DashboardLayout,
});

function DashboardLayout() {
  return (
    <div className="min-h-screen bg-background text-foreground md:flex">
      <DashboardSidebar />
      <main className="min-w-0 flex-1">
        <NeedsGuide>
          <Outlet />
        </NeedsGuide>
      </main>
    </div>
  );
}
