import React, { createContext, useContext, useState } from "react";

// Matches the JSON contract defined above
export type RepoData = any; // You can refine this with the strict interface later

interface RepoContextType {
  repoData: RepoData | null;
  setRepoData: (data: RepoData) => void;
}

const RepoContext = createContext<RepoContextType | undefined>(undefined);

export function RepoProvider({ children }: { children: React.ReactNode }) {
  const [repoData, setRepoData] = useState<RepoData | null>(null);

  return (
    <RepoContext.Provider value={{ repoData, setRepoData }}>
      {children}
    </RepoContext.Provider>
  );
}

export function useRepo() {
  const context = useContext(RepoContext);
  if (context === undefined) {
    throw new Error("useRepo must be used within a RepoProvider");
  }
  return context;
}
