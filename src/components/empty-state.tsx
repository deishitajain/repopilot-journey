import { Link } from "@tanstack/react-router";
import { Inbox } from "lucide-react";
import { Button } from "@/components/ui/button";

export function EmptyState({
  title = "No repository analysed yet.",
  hint = "Paste a GitHub repository to begin.",
  showAction = true,
}: {
  title?: string;
  hint?: string;
  showAction?: boolean;
}) {
  return (
    <div className="flex flex-col items-start gap-3 rounded-2xl border border-dashed border-white/10 bg-white/[0.015] px-5 py-8">
      <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03]">
        <Inbox className="h-4 w-4 text-muted-foreground" />
      </span>
      <p className="text-sm text-foreground/90">{title}</p>
      <p className="text-[13px] leading-relaxed text-muted-foreground">{hint}</p>
      {showAction && (
        <Button asChild variant="subtle" size="sm" className="mt-1">
          <Link to="/">Analyse a repository</Link>
        </Button>
      )}
    </div>
  );
}
