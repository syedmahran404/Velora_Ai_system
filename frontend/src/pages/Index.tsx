//pages/index.tsx
import { useState, useEffect } from "react";
import { useVelora, VeloraProvider } from "@/context/VeloraContext";
import { Header } from "@/components/velora/Header";
import { ChatSidebar } from "@/components/velora/ChatSidebar";
import { ChatArea } from "@/components/velora/ChatArea";
import { ChatInput } from "@/components/velora/ChatInput";
import { SettingsModal } from "@/components/velora/SettingsModal";

function VeloraApp() {
  const { darkMode } = useVelora();
  const [settingsOpen, setSettingsOpen] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
  }, [darkMode]);

  return (
    <div className="flex h-screen flex-col velora-gradient">
      <Header onSettingsOpen={() => setSettingsOpen(true)} />
      <div className="flex flex-1 overflow-hidden">
        <ChatSidebar />
        <main className="flex flex-1 flex-col overflow-hidden">
          <ChatArea />
          <ChatInput />
        </main>
      </div>
      <SettingsModal open={settingsOpen} onOpenChange={setSettingsOpen} />
    </div>
  );
}

const Index = () => (
  <VeloraProvider>
    <VeloraApp />
  </VeloraProvider>
);

export default Index;
