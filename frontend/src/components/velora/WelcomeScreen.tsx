import { VeloraLogo } from "./VeloraLogo";
import { useVelora } from "@/context/VeloraContext";
import { Lightbulb, Code, BookOpen, Zap } from "lucide-react";

const suggestions = [
  {
    icon: Lightbulb,
    label: "Explain quantum computing",
    prompt: "Explain quantum computing in simple terms",
    desc: "Simplify complex ideas",
  },
  {
    icon: Code,
    label: "Write a Python script",
    prompt: "Write a Python script that sorts a list of numbers",
    desc: "Generate clean code",
  },
  {
    icon: BookOpen,
    label: "Summarize a paper",
    prompt: "How do I summarize a research paper effectively?",
    desc: "Distill key insights",
  },
  {
    icon: Zap,
    label: "Optimize my workflow",
    prompt: "Give me tips to optimize my daily workflow",
    desc: "Boost productivity",
  },
];

export function WelcomeScreen() {
  const { sendMessage } = useVelora();

  return (
    <div className="flex flex-1 flex-col items-center justify-center px-6 py-16">
      {/* Logo + Title */}
      <div className="animate-fade-in-up flex flex-col items-center gap-6 text-center">
        <VeloraLogo size={50} />
        <div className="space-y-2.5">
          <h2 className="font-display text-[2.4rem] font-semibold tracking-[0.04em] text-foreground leading-[1.1] text-balance">
            Welcome to VELORA
          </h2>
          <p className="text-[13px] font-body font-normal text-muted-foreground tracking-wide">
            Ask anything. Think deeper. Move faster.
          </p>
        </div>
      </div>

      {/* Suggestion cards */}
      <div
        className="mt-11 grid w-full max-w-[560px] grid-cols-1 sm:grid-cols-2 gap-2 animate-fade-in-up"
        style={{ animationDelay: "100ms" }}
      >
        {suggestions.map((s, i) => (
          <button
            key={s.label}
            onClick={() => sendMessage(s.prompt)}
            style={{ animationDelay: `${120 + i * 45}ms` }}
            className="group flex items-start gap-3.5 rounded-xl border border-border/50 bg-card/65 backdrop-blur-sm px-4 py-3.5 text-left transition-all duration-200 hover:scale-[1.02] hover:shadow-[var(--shadow-md)] hover:border-border/70 hover:bg-card/90 active:scale-[0.99] animate-fade-in-up"
          >
            {/* Icon */}
            <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-secondary/80 transition-all duration-200 group-hover:bg-primary/8">
              <s.icon
                size={14}
                className="text-muted-foreground/55 group-hover:text-primary/70 transition-colors duration-200"
              />
            </div>

            {/* Text */}
            <div className="min-w-0">
              <p className="text-[12.5px] font-medium text-foreground/85 leading-snug">
                {s.label}
              </p>
              <p className="mt-0.5 text-[11px] text-muted-foreground font-body">
                {s.desc}
              </p>
            </div>
          </button>
        ))}
      </div>

      {/* Hint */}
      <p
        className="mt-8 text-[10.5px] text-muted-foreground/85 tracking-wide animate-fade-in-up select-none"
        style={{ animationDelay: "320ms" }}
      >
        Enter to send · Shift + Enter for new line
      </p>
    </div>
  );
}
