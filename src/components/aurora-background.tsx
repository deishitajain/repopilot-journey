import { motion } from "framer-motion";

interface Props {
  className?: string;
  intensity?: "full" | "subtle";
}

export function AuroraBackground({ className = "", intensity = "full" }: Props) {
  const opacity = intensity === "full" ? 0.75 : 0.42;
  return (
    <div
      aria-hidden
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
      style={{ opacity }}
    >
      {/* Base gradient wash */}
      <div
        className="absolute inset-0"
        style={{ background: "var(--gradient-hero)" }}
      />

      {/* Aurora blobs */}
      <motion.div
        className="aurora-blob absolute -top-40 -left-32 h-[520px] w-[520px] rounded-full blur-[160px]"
        style={{
          background:
            "radial-gradient(circle, oklch(0.55 0.18 285 / 0.4), transparent 70%)",
        }}
      />
      <motion.div
        className="aurora-blob-alt absolute top-1/3 -right-40 h-[600px] w-[600px] rounded-full blur-[180px]"
        style={{
          background:
            "radial-gradient(circle, oklch(0.55 0.15 245 / 0.36), transparent 70%)",
        }}
      />
      <motion.div
        className="aurora-blob absolute -bottom-40 left-1/3 h-[500px] w-[500px] rounded-full blur-[170px]"
        style={{
          background:
            "radial-gradient(circle, oklch(0.65 0.1 210 / 0.24), transparent 70%)",
          animationDelay: "-8s",
        }}
      />

      {/* Faint grid overlay */}
      <div className="grid-bg absolute inset-0 opacity-30" />

      {/* Vignette to keep it calm */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at center, transparent 40%, var(--background) 100%)",
        }}
      />
    </div>
  );
}