import { createFileRoute, Navigate } from "@tanstack/react-router";
import { GitBranch, Database, Shield } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useRepo } from "@/lib/repo-context";

export const Route = createFileRoute("/dashboard/settings")({
  component: DashboardSettingsComponent,
});

function DashboardSettingsComponent() {
  const { repoData, rawUrl } = useRepo();

  if (!repoData) {
    return <Navigate to="/" />;
  }

  return (
    <div className="space-y-6">
      <div className="border-b border-border/40 pb-5">
        <h1 className="text-2xl font-bold tracking-tight">Workspace Settings</h1>
        <p className="text-muted-foreground text-sm mt-0.5">
          Active repository connections and analysis configuration.
        </p>
      </div>

      <Card className="bg-card/40 border-border/50">
        <CardHeader>
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <GitBranch className="h-4 w-4 text-primary" />
            Connected Repository
          </CardTitle>
          <CardDescription className="text-xs">
            Live parameters retrieved from your n8n workflow.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-xs">
          <div className="flex justify-between py-2 border-b border-border/30">
            <span className="text-muted-foreground">Target URL:</span>
            <span className="font-mono text-foreground font-medium">{rawUrl || repoData.repository?.url}</span>
          </div>
          <div className="flex justify-between py-2 border-b border-border/30">
            <span className="text-muted-foreground">Repository Name:</span>
            <span className="font-mono text-foreground font-medium">{repoData.repository?.name || "N/A"}</span>
          </div>
          <div className="flex justify-between py-2 border-b border-border/30">
            <span className="text-muted-foreground">Sync Status:</span>
            <Badge className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20 text-[10px]">
              Live
            </Badge>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
