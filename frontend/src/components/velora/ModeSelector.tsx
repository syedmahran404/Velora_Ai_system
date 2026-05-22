//frontend/src/components/velora/ModeSelector.tsx
import { useState, useRef, useEffect } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

const modes = ["Student", "Developer", "Advanced"] as const;
type Mode = (typeof modes)[number];
type ModeValue = "student" | "developer" | "advanced";

interface ModeSelectorProps {
  value?: ModeValue;
  onModeChange?: (mode: ModeValue) => void;
}

const displayToValue = (mode: Mode): ModeValue => mode.toLowerCase() as ModeValue;
const valueToDisplay = (value: ModeValue): Mode =>
  value.charAt(0).toUpperCase() + value.slice(1) as Mode;

export function ModeSelector({ value, onModeChange }: ModeSelectorProps) {
  const [selected, setSelected] = useState<Mode>(valueToDisplay(value || "student"));
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const pick = (mode: Mode) => {
    setSelected(mode);
    setOpen(false);
    onModeChange?.(displayToValue(mode));
  };

  useEffect(() => {
    if (!value) return;
    setSelected(valueToDisplay(value));
  }, [value]);

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-1.5 rounded-full border border-primary/12 bg-primary/6 px-2.5 py-1 transition-all duration-150 hover:bg-primary/10"
      >
        <span className="text-[9.5px] font-medium text-primary/65 tracking-wide">
          Mode: {selected}
        </span>
        <ChevronDown
          size={10}
          className={cn(
            "text-primary/50 transition-transform duration-200",
            open && "rotate-180"
          )}
        />
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-1.5 z-50 min-w-[140px] rounded-xl border border-border/60 bg-popover shadow-[var(--shadow-float)] backdrop-blur-xl animate-scale-in">
          <div className="p-1">
            {modes.map((mode) => (
              <button
                key={mode}
                onClick={() => pick(mode)}
                className={cn(
                  "flex w-full items-center rounded-lg px-3 py-2 text-[11.5px] font-medium transition-colors duration-150",
                  selected === mode
                    ? "bg-primary/10 text-primary"
                    : "text-foreground/75 hover:bg-secondary/80 hover:text-foreground"
                )}
              >
                {mode}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
