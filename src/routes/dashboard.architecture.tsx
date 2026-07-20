import { useState } from "react";
import {
  GitFork,
  Layers,
  Network,
  Box,
  Search,
  Filter,
  Info,
  ArrowRight,
  Code2,
} from "lucide-react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export function DashboardArchitectureComponent() {
  const [selectedModule, setSelectedModule] = useState("react-reconciler");

  return (
    <div className="space-y-6">
      {/* Header & Filter Controls */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-border/40 pb-5">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Badge variant="outline" className="font-mono text-xs">
              facebook/react
            </Badge>
            <Badge className="bg-primary/10 text-primary border-primary/20">
              Architecture Map
            </Badge>
          </div>
          <h1 className="text-2xl font-bold tracking-tight">System Architecture</h1>
          <p className="text-muted-foreground text-sm mt-0.5">
            Interactive structural breakdown of packages, dependencies, and execution flows.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative w-64">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Filter modules..."
              className="pl-9 h-9 text-xs bg-background/50 border-border/50"
            />
          </div>
          <Button variant="outline" size="sm" className="h-9 gap-1.5 text-xs">
            <Filter className="h-3.5 w-3.5" />
            <span>Filter</span>
          </Button>
        </div>
      </div>

      {/* Main Workspace Grid */}
      <Tabs defaultValue="graph" className="space-y-6">
        <div className="flex items-center justify-between border-b border-border/30 pb-3">
          <TabsList className="bg-muted/40 p-1 border border-border/40">
            <TabsTrigger value="graph" className="text-xs gap-2">
              <Network className="h-3.5 w-3.5" />
              <span>Dependency Graph</span>
            </TabsTrigger>
            <TabsTrigger value="matrix" className="text-xs gap-2">
              <Layers className="h-3.5 w-3.5" />
              <span>Directory Matrix</span>
            </TabsTrigger>
            <TabsTrigger value="hierarchy" className="text-xs gap-2">
              <Box className="h-3.5 w-3.5" />
              <span>Module Hierarchy</span>
            </TabsTrigger>
          </TabsList>

          <span className="text-xs text-muted-foreground font-mono">
            Showing 12 Core Packages
          </span>
        </div>

        <TabsContent value="graph" className="mt-0 space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Visual Diagram Representation View */}
            <Card className="lg:col-span-2 bg-card/40 border-border/50 flex flex-col justify-between min-h-[420px]">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-semibold flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <GitFork className="h-4 w-4 text-primary" />
                    Interactive Package Map
                  </span>
                  <Badge variant="secondary" className="text-[10px] font-mono">
                    Zoom: 100%
                  </Badge>
                </CardTitle>
                <CardDescription className="text-xs">
                  Click on any node to inspect module relationships and boundaries.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex-1 flex items-center justify-center p-6">
                <div className="w-full h-full rounded-lg border border-dashed border-border/60 bg-accent/10 flex flex-col items-center justify-center p-8 text-center">
                  <Network className="h-12 w-12 text-primary/40 mb-3 animate-pulse" />
                  <p className="text-sm font-medium text-foreground">Package Graph View</p>
                  <p className="text-xs text-muted-foreground max-w-sm mt-1">
                    Nodes represent standalone packages (<code className="font-mono">react</code>, <code className="font-mono">react-dom</code>, <code className="font-mono">scheduler</code>) and directional links show dependency resolution.
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Selected Module Detail Panel */}
            <Card className="bg-card/40 border-border/50 flex flex-col justify-between">
              <div>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <Badge variant="outline" className="font-mono text-[10px]">
                      Selected Module
                    </Badge>
                    <Info className="h-4 w-4 text-muted-foreground" />
                  </div>
                  <CardTitle className="text-base font-mono mt-2">
                    {selectedModule}
                  </CardTitle>
                  <CardDescription className="text-xs">
                    Core reconciliation engine & Fiber node architecture.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4 text-xs">
                  <div className="p-3 rounded-md bg-accent/20 border border-border/30 space-y-2">
                    <div className="flex justify-between text-muted-foreground">
                      <span>Internal Dependencies:</span>
                      <span className="font-mono font-medium text-foreground">4 packages</span>
                    </div>
                    <div className="flex justify-between text-muted-foreground">
                      <span>Export Count:</span>
                      <span className="font-mono font-medium text-foreground">32 functions</span>
                    </div>
                    <div className="flex justify-between text-muted-foreground">
                      <span>Complexity Score:</span>
                      <span className="font-mono font-medium text-amber-500">High (A+)</span>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-semibold text-foreground mb-1.5">Direct Imports</h4>
                    <ul className="space-y-1 font-mono text-[11px] text-muted-foreground">
                      <li className="flex items-center gap-1.5">
                        <Code2 className="h-3 w-3 text-primary" />
                        <span>packages/scheduler</span>
                      </li>
                      <li className="flex items-center gap-1.5">
                        <Code2 className="h-3 w-3 text-primary" />
                        <span>packages/shared</span>
                      </li>
                    </ul>
                  </div>
                </CardContent>
              </div>

              <div className="p-6 pt-0">
                <Button className="w-full gap-2 text-xs" size="sm">
                  <span>Explore In Learning Path</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </div>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="matrix" className="mt-0">
          <Card className="bg-card/40 border-border/50 p-6 text-center text-sm text-muted-foreground">
            Directory Matrix View available for deep component mapping.
          </Card>
        </TabsContent>

        <TabsContent value="hierarchy" className="mt-0">
          <Card className="bg-card/40 border-border/50 p-6 text-center text-sm text-muted-foreground">
            Module Hierarchy View available for structural directory inspection.
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

export default DashboardArchitectureComponent;
