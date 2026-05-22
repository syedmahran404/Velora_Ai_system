import { Sparkles } from "lucide-react";

export function VeloraLogoSparkles({ size = 28 }: { size?: number }) {
  return (
    <div
      className="relative flex items-center justify-center rounded-xl bg-primary glow-primary-sm"
      style={{ width: size, height: size }}
    >
      <Sparkles
        className="text-primary-foreground"
        size={size * 0.55}
        strokeWidth={2.5}
      />
    </div>
  );
}

export function VeloraLogo({ size = 28 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="shrink-0"
      aria-label="Velora"
    >
      <polygon
        points="50,2 93,27 93,73 50,98 7,73 7,27"
        stroke="currentColor"
        strokeWidth="4"
        fill="none"
      />
      <path
        d="M35 30 L50 72 L65 30"
        stroke="currentColor"
        strokeWidth="6"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </svg>
  );
}