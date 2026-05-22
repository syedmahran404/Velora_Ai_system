// frontend/src/components/velora/TypingIndicator.tsx
import { VeloraLogo } from "./VeloraLogo";

export function TypingIndicator() {
  return (
    <div className="flex items-start gap-3 animate-fade-in">
      <div className="mt-0.5 shrink-0">
        <VeloraLogo size={28} />
      </div>
      <div className="glass rounded-2xl rounded-bl-sm px-5 py-3.5">
        <div className="flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-muted-foreground/50 animate-typing-dot" style={{ animationDelay: "0ms" }} />
          <span className="h-1.5 w-1.5 rounded-full bg-muted-foreground/50 animate-typing-dot" style={{ animationDelay: "220ms" }} />
          <span className="h-1.5 w-1.5 rounded-full bg-muted-foreground/50 animate-typing-dot" style={{ animationDelay: "440ms" }} />
        </div>
      </div>
    </div>
  );
}