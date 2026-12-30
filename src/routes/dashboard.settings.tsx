import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { PageHeader } from "./dashboard.index";
import { useAnalysisContext } from "@/lib/analysis-context";

export const Route = createFileRoute("/dashboard/settings")({
  component: SettingsPage,
});

function SettingsPage() {
  const { analysis, settings, setSettings, forget } = useAnalysisContext();
  const navigate = useNavigate();
  return (
    <div className="mx-auto max-w-3xl px-6 py-10 md:px-10 md:py-14">
      <PageHeader
        eyebrow="Settings"
        title="Preferences"
        subtitle="Your guide and progress are kept in this browser only."
      />
      <div className="divide-y divide-white/5 rounded-2xl surface-elevated">
        <Row
          id="checkpoints"
          title="Checkpoint questions"
          text="Ask a question or two after each file."
        >
          <Switch
            className="data-[state=checked]:bg-cyan"
            aria-labelledby="checkpoints"
            checked={settings.checkpoints}
            onCheckedChange={(checkpoints) => setSettings({ checkpoints })}
          />
        </Row>
        <Row
          id="refresh"
          title="Read the repository again"
          text="Rebuild the guide from the latest code. Your progress is kept."
        >
          <Button
            variant="subtle"
            size="sm"
            onClick={() => {
              const repo = analysis!.repository.url;
              void navigate({ to: "/loading", search: { repo } });
            }}
          >
            Refresh
          </Button>
        </Row>
        <Row
          id="forget"
          title="Clear saved data"
          text="Removes the guide and all progress from this browser."
        >
          <Button variant="subtle" size="sm" onClick={forget}>
            Clear
          </Button>
        </Row>
      </div>
    </div>
  );
}

function Row({
  id,
  title,
  text,
  children,
}: {
  id: string;
  title: string;
  text: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-6 p-6">
      <div>
        <p id={id} className="text-sm font-medium">
          {title}
        </p>
        <p className="mt-1 text-xs text-muted-foreground">{text}</p>
      </div>
      {children}
    </div>
  );
}
