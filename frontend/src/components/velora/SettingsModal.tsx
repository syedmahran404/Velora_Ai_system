import { useVelora } from "@/context/VeloraContext";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Brain, Moon, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface SettingsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function SettingsModal({ open, onOpenChange }: SettingsModalProps) {
  const { darkMode, setDarkMode, memoryActive, setMemoryActive } = useVelora();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="glass rounded-2xl border-border/50 sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold">Settings</DialogTitle>
          <DialogDescription>Customize your VELORA experience</DialogDescription>
        </DialogHeader>

        <div className="space-y-5 py-2">
          {/* Appearance */}
          <div className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Appearance</h3>
            <div className="flex items-center justify-between rounded-xl bg-secondary/50 px-4 py-3">
              <div className="flex items-center gap-2">
                <Moon size={16} className="text-muted-foreground" />
                <Label htmlFor="dark-mode" className="cursor-pointer text-sm font-medium">Dark Mode</Label>
              </div>
              <Switch id="dark-mode" checked={darkMode} onCheckedChange={setDarkMode} />
            </div>
          </div>

          <Separator />

          {/* Memory */}
          <div className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">AI Features</h3>
            <div className="flex items-center justify-between rounded-xl bg-secondary/50 px-4 py-3">
              <div className="flex items-center gap-2">
                <Brain size={16} className="text-muted-foreground" />
                <Label htmlFor="memory" className="cursor-pointer text-sm font-medium">Memory</Label>
              </div>
              <Switch id="memory" checked={memoryActive} onCheckedChange={setMemoryActive} />
            </div>
            <p className="text-xs text-muted-foreground px-1">
              When enabled, VELORA remembers context from previous conversations.
            </p>
          </div>

          <Separator />

          {/* Danger zone */}
          <div className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Data</h3>
            <Button variant="outline" className="w-full gap-2 rounded-xl border-destructive/30 text-destructive hover:bg-destructive/10">
              <Trash2 size={14} />
              Clear All Conversations
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
