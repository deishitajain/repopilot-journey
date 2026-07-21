import { GitBranch, RefreshCw, Save, Shield, Sliders, Database } from "lucide-react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export function DashboardSettingsComponent() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-border/40 pb-5">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Badge variant="outline" className="font-mono text-xs">
              facebook/react
            </Badge>
            <Badge className="bg-primary/10 text-primary border-primary/20">
              Workspace Settings
            </Badge>
          </div>
          <h1 className="text-2xl font-bold tracking-tight">Settings & Configuration</h1>
          <p className="text-muted-foreground text-sm mt-0.5">
            Manage target repository indexing, intelligence parameters, and developer preferences.
          </p>
        </div>

        <Button size="sm" className="gap-2 text-xs">
          <Save className="h-3.5 w-3.5" />
          <span>Save Changes</span>
        </Button>
      </div>

      {/* Settings Sections Tabs */}
      <Tabs defaultValue="repository" className="space-y-6">
        <TabsList className="bg-muted/40 p-1 border border-border/40">
          <TabsTrigger value="repository" className="text-xs gap-2">
            <GitBranch className="h-3.5 w-3.5" />
            <span>Target Repository</span>
          </TabsTrigger>
          <TabsTrigger value="intelligence" className="text-xs gap-2">
            <Database className="h-3.5 w-3.5" />
            <span>Indexing & Analysis</span>
          </TabsTrigger>
          <TabsTrigger value="preferences" className="text-xs gap-2">
            <Sliders className="h-3.5 w-3.5" />
            <span>Preferences</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="repository" className="mt-0 space-y-4">
          <Card className="bg-card/40 border-border/50">
            <CardHeader>
              <CardTitle className="text-sm font-semibold">Active Repository Connection</CardTitle>
              <CardDescription className="text-xs">
                Configure the target codebase repository analyzed by RepoPilot.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-xs font-medium">Repository URL or Slug</Label>
                  <Input
                    defaultValue="facebook/react"
                    className="h-9 text-xs bg-background/50 border-border/50 font-mono"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-xs font-medium">Default Target Branch</Label>
                  <Input
                    defaultValue="main"
                    className="h-9 text-xs bg-background/50 border-border/50 font-mono"
                  />
                </div>
              </div>

              <div className="pt-2 flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-foreground">Sync Status</p>
                  <p className="text-[11px] text-muted-foreground">
                    Last synchronized 2 hours ago from GitHub
                  </p>
                </div>
                <Button variant="outline" size="sm" className="gap-1.5 text-xs">
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>Re-sync Now</span>
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="intelligence" className="mt-0 space-y-4">
          <Card className="bg-card/40 border-border/50">
            <CardHeader>
              <CardTitle className="text-sm font-semibold">Code Intelligence & AST Parser</CardTitle>
              <CardDescription className="text-xs">
                Tune depth of static code analysis and dependency graph generation.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between py-2 border-b border-border/30">
                <div>
                  <Label className="text-xs font-medium block">Automatic Re-indexing</Label>
                  <p className="text-[11px] text-muted-foreground">
                    Automatically re-analyze architectural graphs when new commits are pushed.
                  </p>
                </div>
                <Switch defaultChecked />
              </div>

              <div className="flex items-center justify-between py-2 border-b border-border/30">
                <div>
                  <Label className="text-xs font-medium block">Include Private Packages</Label>
                  <p className="text-[11px] text-muted-foreground">
                    Parse internal/unexported monorepo packages during dependency mapping.
                  </p>
                </div>
                <Switch defaultChecked />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="preferences" className="mt-0">
          <Card className="bg-card/40 border-border/50 p-6 text-center text-sm text-muted-foreground">
            User Interface and Developer Preferences view.
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

export default DashboardSettingsComponent;
