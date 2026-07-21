import { createFileRoute } from "@tanstack/react-router";
import { Switch } from "@/components/ui/switch";
import { PageHeader } from "./dashboard.index";

export const Route = createFileRoute("/dashboard/settings")({
  component: SettingsPage,
});

const SETTINGS = [
  { label: "Weekly progress email", desc: "A quiet Monday summary of what you've learned." },
  { label: "Checkpoint questions", desc: "Interactive quizzes after each concept." },
  { label: "Auto-generate architecture", desc: "Rebuild the graph as the repository changes." },
  { label: "Share journeys with team", desc: "Team members can view your learning paths." },
];

function SettingsPage() {
  return (
    <div className="mx-auto max-w-3xl px-6 py-10 md:px-10 md:py-14">
      <PageHeader
        eyebrow="Settings"
        title="Preferences"
        subtitle="Fine-tune how RepoPilot works for you."
      />

      <div className="rounded-2xl surface-elevated divide-y divide-white/5">
        {SETTINGS.map((s, i) => (
          <div key={s.label} className="flex items-center justify-between p-6">
            <div>
              <p className="text-sm font-medium">{s.label}</p>
              <p className="mt-1 text-xs text-muted-foreground">{s.desc}</p>
            </div>
            <Switch defaultChecked={i < 2} />
          </div>
        ))}
      </div>
    </div>
  );
}