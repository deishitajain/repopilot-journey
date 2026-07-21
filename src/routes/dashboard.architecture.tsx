import { createFileRoute, Navigate } from "@tanstack/react-router";
import { GitFork, Layers, Network, FileCode, Play, Package } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useRepo } from "@/lib/repo-context";

export const Route = createFileRoute("/dashboard/architecture")({
  component: DashboardArchitectureComponent,
});

function DashboardArchitectureComponent() {
  const { repoData } = useRepo();

  if (!repoData) {
    return <Navigate to="/" />;
  }

  const { repository, architecture, systemOverview, entryPoints, dependencies, executionFlow } = repoData;
  const activeEntryPoints = entryPoints || architecture?.keyEntryPoints || [];

  return (
    <div className="space-y-6">
      <div className="border-b border-border/40 pb-5">
        <div className="flex items-center gap-2 mb-1">
          <Badge variant="outline" className="font-mono text-xs">
            {repository?.name || "Repository"}
          </Badge>
          <Badge className="bg-primary/10 text-primary border-primary/20">
            Architecture Map
          </Badge>
        </div>
        <h1 className="text-2xl font-bold tracking-tight">System Architecture</h1>
        <p className="text-muted-foreground text-sm mt-0.5">
          {systemOverview?.description || architecture?.overview || "Structural breakdown of modules, dependencies, and execution flows."}
        </p>
      </div>

      <Tabs defaultValue="entrypoints" className="space-y-6">
        <TabsList className="bg-muted/40 p-1 border border-border/40">
          <TabsTrigger value="entrypoints" className="text-xs gap-2">
            <FileCode className="h-3.5 w-3.5" />
            <span>Entry Points ({activeEntryPoints.length})</span>
          </TabsTrigger>
          <TabsTrigger value="flow" className="text-xs gap-2">
            <Play className="h-3.5 w-3.5" />
            <span>Execution Flow ({executionFlow?.length || 0})</span>
          </TabsTrigger>
          <TabsTrigger value="dependencies" className="text-xs gap-2">
            <Package className="h-3.5 w-3.5" />
            <span>Dependencies ({dependencies?.length || 0})</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="entrypoints" className="mt-0">
          <Card className="bg-card/40 border-border/50">
            <CardHeader>
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <GitFork className="h-4 w-4 text-primary" />
                Key Entry Points & Structural Hubs
              </CardTitle>
            </CardHeader>
            <CardContent>
              {activeEntryPoints.length === 0 ? (
                <p className="text-xs text-muted-foreground">No explicit entry points returned.</p>
              ) : (
                <div className="divide-y divide-border/30">
                  {activeEntryPoints.map((point, idx) => (
                    <div key={idx} className="py-3 flex flex-col md:flex-row md:items-center justify-between gap-2">
                      <div className="flex items-center gap-3">
                        {point.badge && (
                          <Badge variant="secondary" className="font-mono text-[10px]">
                            {point.badge}
                          </Badge>
                        )}
                        <span className="font-mono text-xs font-semibold text-foreground">{point.path}</span>
                      </div>
                      <span className="text-xs text-muted-foreground">{point.description}</span>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="flow" className="mt-0">
          <Card className="bg-card/40 border-border/50">
            <CardHeader>
              <CardTitle className="text-sm font-semibold">Execution Flow Order</CardTitle>
              <CardDescription className="text-xs">
                Sequential execution path when the system processes data or requests.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {!executionFlow || executionFlow.length === 0 ? (
                <p className="text-xs text-muted-foreground">No execution flow steps specified.</p>
              ) : (
                <div className="space-y-4">
                  {executionFlow.map((step) => (
                    <div key={step.step} className="p-3.5 rounded-lg bg-accent/20 border border-border/30 space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-primary">Step {step.step}: {step.title}</span>
                        {step.file && (
                          <Badge variant="outline" className="font-mono text-[10px]">
                            {step.file}
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground leading-relaxed">{step.description}</p>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="dependencies" className="mt-0">
          <Card className="bg-card/40 border-border/50">
            <CardHeader>
              <CardTitle className="text-sm font-semibold">Internal & External Dependencies</CardTitle>
            </CardHeader>
            <CardContent>
              {!dependencies || dependencies.length === 0 ? (
                <p className="text-xs text-muted-foreground">No dependencies listed.</p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {dependencies.map((dep, idx) => (
                    <div key={idx} className="p-3 rounded-lg bg-accent/20 border border-border/30 flex items-center justify-between">
                      <div>
                        <p className="text-xs font-semibold font-mono text-foreground">{dep.name}</p>
                        {dep.description && (
                          <p className="text-[11px] text-muted-foreground mt-0.5">{dep.description}</p>
                        )}
                      </div>
                      <Badge variant="secondary" className="text-[10px] font-mono">
                        {dep.type}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
