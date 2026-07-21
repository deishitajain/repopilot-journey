import { createFileRoute, Navigate } from "@tanstack/react-router";
import { Download, FileText, Share2 } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useRepo } from "@/lib/repo-context";

export const Route = createFileRoute("/dashboard/exports")({
  component: DashboardExportsComponent,
});

function DashboardExportsComponent() {
  const { repoData } = useRepo();

  if (!repoData) {
    return <Navigate to="/" />;
  }

  return (
    <div className="space-y-6 pb-16">
      <div className="border-b border-border/40 pb-5">
        <h1 className="text-2xl font-bold tracking-tight">Take your journey with you</h1>
        <p className="text-muted-foreground text-sm mt-0.5">
          Every learning path is portable—send it to the tool your team already lives in.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="bg-card/30 border-border/40 flex flex-col justify-between">
          <CardHeader>
            <CardTitle className="text-base font-semibold">Markdown</CardTitle>
            <CardDescription className="text-xs">
              Portable, versionable, works everywhere developers work.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button size="sm" variant="outline" className="w-full text-xs">
              Export
            </Button>
          </CardContent>
        </Card>

        <Card className="bg-card/30 border-border/40 flex flex-col justify-between">
          <CardHeader>
            <CardTitle className="text-base font-semibold">PDF</CardTitle>
            <CardDescription className="text-xs">
              Print-ready, share with anyone—no login required.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button size="sm" variant="outline" className="w-full text-xs">
              Export
            </Button>
          </CardContent>
        </Card>

        <Card className="bg-card/30 border-border/40 flex flex-col justify-between">
          <CardHeader>
            <CardTitle className="text-base font-semibold">Notion</CardTitle>
            <CardDescription className="text-xs">
              Sync directly into a Notion database as pages.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button size="sm" variant="outline" className="w-full text-xs">
              Export
            </Button>
          </CardContent>
        </Card>

        <Card className="bg-card/30 border-border/40 flex flex-col justify-between">
          <CardHeader>
            <CardTitle className="text-base font-semibold">Obsidian</CardTitle>
            <CardDescription className="text-xs">
              A vault of linked notes, ready for graph view.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button size="sm" variant="outline" className="w-full text-xs">
              Export
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
