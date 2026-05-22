import { useVelora } from "@/context/VeloraContext";
import { VeloraLogo } from "./VeloraLogo";
import { Moon, Sun, Settings, Brain, PanelLeftClose, PanelLeft } from "lucide-react";
import { ModeSelector } from "./ModeSelector";
import { Button } from "@/components/ui/button";
import { useState, useEffect } from "react";

interface HeaderProps {
  onSettingsOpen: () => void;
}

export function Header({ onSettingsOpen }: HeaderProps) {
  const {
    agentStatus,
    memoryActive,
    darkMode,
    setDarkMode,
    sidebarOpen,
    setSidebarOpen,
    selectedMode,
    setSelectedMode,
  } = useVelora();
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    const goOnline = () => setIsOnline(true);
    const goOffline = () => setIsOnline(false);
    window.addEventListener("online", goOnline);
    window.addEventListener("offline", goOffline);
    return () => {
      window.removeEventListener("online", goOnline);
      window.removeEventListener("offline", goOffline);
    };
  }, []);

  return (
    <header className="glass-subtle sticky top-0 z-30 flex h-16 items-center justify-between px-5">
      <div className="flex items-center gap-3.5">
        {/* Sidebar toggle */}
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="h-8 w-8 rounded-lg text-muted-foreground/60 hover:text-foreground hover:bg-secondary/70 transition-all duration-150"
        >
          {sidebarOpen ? <PanelLeftClose size={16} /> : <PanelLeft size={16} />}
        </Button>

        {/* Brand */}
        <div className="flex items-center gap-3">
          <VeloraLogo size={30} />
          <div className="leading-none">
            <h1 className="font-display text-[1.3rem] font-semibold tracking-[0.05em] text-foreground leading-none">
              VELORA
            </h1>
            <p className="text-[9px] font-body font-medium tracking-[0.12em] text-muted-foreground leading-none mt-[3px] uppercase">
              Intelligent Assistant
            </p>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-1.5">
        {/* Agent thinking indicator — only during active states */}
        {agentStatus !== "online" && (
          <div className="flex items-center gap-1.5 rounded-full bg-secondary/70 px-2.5 py-1 mr-1 animate-fade-in">
            <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
            <span className="text-[10.5px] font-medium text-muted-foreground tracking-wide">
              {agentStatus === "thinking" ? "Thinking…" : "Processing…"}
            </span>
          </div>
        )}

        {/* Online/Offline indicator */}
        <div className="flex items-center gap-1.5 mr-0.5 select-none">
          <span
            className={`h-1.5 w-1.5 rounded-full ${isOnline ? "bg-emerald-500" : "bg-red-500"}`}
          />
          <span
            className={`text-[9.5px] font-medium tracking-wide ${isOnline ? "text-emerald-500" : "text-red-500"}`}
          >
            {isOnline ? "ONLINE" : "OFFLINE"}
          </span>
        </div>

        {/* Memory badge — minimal */}
        {memoryActive && (
          <div className="flex items-center gap-1.5 rounded-full border border-primary/12 bg-primary/6 px-2.5 py-1 mr-0.5">
            <Brain size={10} className="text-primary/70" />
            <span className="text-[9.5px] font-medium text-primary/65 tracking-wide">Memory</span>
          </div>
        )}

        <ModeSelector
          value={selectedMode}
          onModeChange={setSelectedMode}
        />

        {/* Dark mode toggle */}
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setDarkMode(!darkMode)}
          className="h-8 w-8 rounded-lg text-muted-foreground/60 hover:text-foreground hover:bg-secondary/70 transition-all duration-150"
        >
          {darkMode ? <Sun size={14} /> : <Moon size={14} />}
        </Button>

        {/* Settings */}
        <Button
          variant="ghost"
          size="icon"
          onClick={onSettingsOpen}
          className="h-8 w-8 rounded-lg text-muted-foreground/60 hover:text-foreground hover:bg-secondary/70 transition-all duration-150"
        >
          <Settings size={14} />
        </Button>
      </div>
    </header>
  );
}
