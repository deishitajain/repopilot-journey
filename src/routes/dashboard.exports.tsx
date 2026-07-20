import {
  Download,
  FileCode,
  FileText,
  Image as ImageIcon,
  Check,
  Clock,
  Share2,
  ExternalLink,
} from "lucide-react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface ExportOption {
  id: string;
  title: string;
  description: string;
  format: "SVG" | "PNG" | "MD" | "JSON";
  category: "Diagrams" | "Documentation" | "Data";
  icon: React.ComponentType<{ className?: string }>;
  size: string;
}

const exportOptions: ExportOption[] = [
  {
    id: "arch-graph",
    title: "Architecture Dependency Map",
    description: "Vector or bitmap export of the complete package interaction graph.",
    format: "SVG",
    category: "Diagrams",
    icon: ImageIcon,
    size: "~1.2 MB",
  },
  {
    id: "walkthrough-md",
    title: "Learning Path Walkthrough Notes",
    description: "Markdown documentation bundle including all notes and key takeaways.",
    format: "MD",
    category: "Documentation",
    icon: FileText,
    size: "~45 KB",
  },
  {
    id: "repo-schema",
    title: "Codebase Metadata & AST Schema",
    description: "Raw JSON structure containing module definitions, entry points, and boundaries.",
    format: "JSON",
    category: "Data",
    icon: FileCode,
    size: "~320 KB",
  },
];

export function DashboardExportsComponent() {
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
              Artifacts & Exports
            </Badge>
          </div>
          <h1 className="text-2xl font-bold tracking-tight">Exports Hub</h1>
          <p className="text-muted-foreground text-sm mt-0.5">
            Export generated architecture diagrams, technical notes, and module data.
          </p>
        </div>
      </div>

      {/* Available Export Options Grid */}
      <div className="space-y-4">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Available Export Bundles
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {exportOptions.map((item) => (
            <Card key={item.id} className="bg-card/40 border-border/50 flex flex-col justify-between">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between mb-2">
                  <div className="h-8 w-8 rounded-md bg-primary/10 border border-primary/20 flex items-center justify-center text-primary">
                    <item.icon className="h-4 w-4" />
                  </div>
                  <Badge variant="secondary" className="font-mono text-[10px]">
                    {item.format}
                  </Badge>
                </div>
                <CardTitle className="text-sm font-semibold">{item.title}</CardTitle>
                <CardDescription className="text-xs leading-relaxed mt-1">
                  {item.description}
                </CardDescription>
              </CardHeader>

              <CardContent className="pt-0">
                <div className="flex items-center justify-between text-[11px] text-muted-foreground mb-3 pt-2 border-t border-border/30">
                  <span>Estimated Size</span>
                  <span className="font-mono text-foreground font-medium">{item.size}</span>
                </div>
                <Button size="sm" className="w-full gap-2 text-xs">
                  <Download className="h-3.5 w-3.5" />
                  <span>Download {item.format}</span>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Recent Exports History Table */}
      <Card className="bg-card/40 border-border/50">
        <CardHeader>
          <CardTitle className="text-sm font-semibold flex items-center justify-between">
            <span className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-primary" />
              Recent Export Activity
            </span>
          </CardTitle>
          <CardDescription className="text-xs">
            Previously generated exports and download links.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="divide-y divide-border/30 text-xs">
            <div className="py-3 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Check className="h-4 w-4 text-emerald-500 shrink-0" />
                <div>
                  <p className="font-medium text-foreground">architecture-dependency-map.svg</p>
                  <p className="text-[11px] text-muted-foreground">Generated 10 minutes ago</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                  <Share2 className="h-3.5 w-3.5 text-muted-foreground" />
                </Button>
                <Button variant="outline" size="sm" className="h-8 gap-1.5 text-xs">
                  <Download className="h-3.5 w-3.5" />
                  <span>Re-download</span>
                </Button>
              </div>
            </div>

            <div className="py-3 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Check className="h-4 w-4 text-emerald-500 shrink-0" />
                <div>
                  <p className="font-medium text-foreground">reconciler-walkthrough-notes.md</p>
                  <p className="text-[11px] text-muted-foreground">Generated 1 hour ago</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                  <Share2 className="h-3.5 w-3.5 text-muted-foreground" />
                </Button>
                <Button variant="outline" size="sm" className="h-8 gap-1.5 text-xs">
                  <Download className="h-3.5 w-3.5" />
                  <span>Re-download</span>
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default DashboardExportsComponent;
