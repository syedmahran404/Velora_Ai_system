// frontend/src/components/velora/ChatArea.tsx
import { useVelora, Message } from "@/context/VeloraContext";
import { useEffect, useRef } from "react";
import { User } from "lucide-react";
import { VeloraLogo } from "./VeloraLogo";
import { cn } from "@/lib/utils";
import { WelcomeScreen } from "./WelcomeScreen";
import { TypingIndicator } from "./TypingIndicator";

export function ChatArea() {
  const { activeChat, agentStatus } = useVelora();
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeChat?.messages.length, agentStatus]);

  if (!activeChat || activeChat.messages.length === 0) {
    return <WelcomeScreen />;
  }

  const lastMessage = activeChat.messages[activeChat.messages.length - 1];
  const showTypingIndicator =
    agentStatus === "thinking" &&
    !!lastMessage &&
    lastMessage.role === "assistant" &&
    !lastMessage.content.trim();

  return (
    <div className="flex-1 overflow-y-auto scroll-smooth bg-background/40">
      <div className="mx-auto max-w-[680px] space-y-7 px-5 py-10">
        {activeChat.messages
          .filter((msg) => !(showTypingIndicator && msg.id === lastMessage?.id))
          .map((msg, i) => (
          <ChatBubble key={msg.id} message={msg} index={i} />
        ))}
        {showTypingIndicator && <TypingIndicator />}
        <div ref={bottomRef} />
      </div>
    </div>
  );
}

function ChatBubble({ message, index }: { message: Message; index: number }) {
  const { sendMessage } = useVelora();
  const isUser = message.role === "user";

  const time = new Date(message.timestamp).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div
      className={cn(
        "flex gap-3 animate-fade-in-up",
        isUser ? "justify-end" : "justify-start"
      )}
      style={{ animationDelay: `${Math.min(index * 35, 180)}ms` }}
    >
      {/* AI avatar */}
      {!isUser && (
        <div className="mt-0.5 shrink-0">
          <VeloraLogo size={28} />
        </div>
      )}

      <div
        className={cn(
          "max-w-[76%] rounded-2xl px-4 py-3 transition-all duration-200",
          isUser
            ? [
                "bg-velora-user-bubble text-velora-user-bubble-foreground",
                "rounded-br-[6px]",
                "shadow-[var(--shadow-sm)]",
              ]
            : [
                "glass text-velora-ai-bubble-foreground",
                "rounded-bl-[6px]",
                "shadow-[var(--shadow-md)]",
              ]
        )}
      >
        <p className="text-[13.5px] leading-[1.7] whitespace-pre-wrap font-body tracking-[0.006em]">
          {message.content}
        </p>

        {/* Suggestions (AI only) */}
        {!isUser &&
          message.suggestions &&
          message.suggestions.length > 0 && (
            <div className="mt-3 space-y-1">
              {message.suggestions.map((s, i) => (
                <button
                  key={i}
                  onClick={() => sendMessage(s)}
                  className="inline-flex mr-2 mt-1 rounded-full border border-border/60 bg-secondary/30 px-2.5 py-1 text-[11px] text-foreground/80 transition-colors hover:bg-secondary/60"
                >
                  {s}
                </button>
              ))}
            </div>
          )}

        <p className="mt-2 text-[10px] text-muted-foreground/40 text-right font-body tracking-wide select-none">
          {time}
        </p>
      </div>

      {/* User avatar */}
      {isUser && (
        <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-secondary border border-border/40 shadow-[var(--shadow-xs)]">
          <User size={12} className="text-muted-foreground/70" />
        </div>
      )}
    </div>
  );
}