export async function fetchRepoIntelligence(repoUrl: string) {
  const webhookUrl = import.meta.env.VITE_N8N_WEBHOOK;
  
  if (!webhookUrl) {
    throw new Error("VITE_N8N_WEBHOOK environment variable is missing.");
  }

  const response = await fetch(webhookUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ repoUrl }),
  });

  if (!response.ok) {
    throw new Error(`Analysis failed with status: ${response.status}`);
  }

  return await response.json();
}
