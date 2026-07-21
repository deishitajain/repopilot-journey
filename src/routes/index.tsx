import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowRight, Github } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useRepo } from "@/lib/repo-context";

export const Route = createFileRoute("/")({
  component: LandingPage,
});

function LandingPage() {
  const [inputUrl, setInputUrl] = useState("");
  const navigate = useNavigate();
  const { setRawUrl } = useRepo();

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputUrl.trim()) return;
    setRawUrl(inputUrl.trim());
    navigate({ to: "/loading", search: { url: inputUrl.trim() } });
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-background">
      <div className="max-w-md w-full space-y-8 text-center">
        <div>
          <h1 className="text-4xl font-bold tracking-tight">RepoPilot</h1>
          <p className="text-muted-foreground mt-2">
            Enter a GitHub repository to generate a personalized learning journey and architectural map.
          </p>
        </div>

        <form onSubmit={handleGenerate} className="space-y-4">
          <div className="relative">
            <Github className="absolute left-3 top-3 h-5 w-5 text-muted-foreground" />
            <Input
              value={inputUrl}
              onChange={(e) => setInputUrl(e.target.value)}
              placeholder="https://github.com/owner/repo"
              className="pl-10 h-12"
              required
            />
          </div>
          <Button type="submit" className="w-full h-12 text-lg">
            Generate Learning Journey
            <ArrowRight className="ml-2 h-5 w-5" />
          </Button>
        </form>
      </div>
    </div>
  );
}
