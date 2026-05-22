import { useVelora, Chat } from "@/context/VeloraContext";
import { Plus, MessageSquare, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function ChatSidebar() {
  const { chats, activeChat, sidebarOpen, createNewChat, selectChat, deleteChat } = useVelora();

  if (!sidebarOpen) return null;

  const groupedChats = groupChatsByDate(chats);

  return (
    <aside className="flex h-full w-[15.5rem] shrink-0 flex-col border-r border-border/70 bg-sidebar shadow-[1px_0_0_0_hsl(var(--border)/0.35)]">
      {/* New Chat */}
      <div className="px-3 pt-3 pb-2">
        <Button
          onClick={createNewChat}
          variant="outline"
          className="w-full gap-2 rounded-xl text-[12.5px] font-medium border-border/50 bg-card/40 hover:bg-primary hover:text-primary-foreground hover:border-primary shadow-[var(--shadow-xs)] transition-all duration-200 hover:scale-[1.015] active:scale-[0.985]"
        >
          <Plus size={13} />
          New Chat
        </Button>
      </div>

      {/* Chat list */}
      <div className="flex-1 overflow-y-auto px-2 pb-4 space-y-4">
        {groupedChats.map(([label, groupChats]) => (
          <div key={label}>
            <p className="px-3 pt-2 pb-1 text-[9px] font-semibold uppercase tracking-[0.14em] text-muted-foreground/85 font-body select-none">
              {label}
            </p>
            <div className="space-y-0.5">
              {groupChats.map((chat) => (
                <ChatItem
                  key={chat.id}
                  chat={chat}
                  isActive={activeChat?.id === chat.id}
                  onSelect={() => selectChat(chat.id)}
                  onDelete={() => deleteChat(chat.id)}
                />
              ))}
            </div>
          </div>
        ))}
        {chats.length === 0 && (
          <p className="px-3 py-12 text-center text-[11.5px] text-muted-foreground/40 font-body">
            No conversations yet
          </p>
        )}
      </div>
    </aside>
  );
}

function ChatItem({
  chat,
  isActive,
  onSelect,
  onDelete,
}: {
  chat: Chat;
  isActive: boolean;
  onSelect: () => void;
  onDelete: () => void;
}) {
  return (
    <div
      onClick={onSelect}
        className={cn(
          "sidebar-item-active group relative flex cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2.5 transition-all duration-150",
          isActive
            ? "bg-sidebar-accent shadow-[var(--shadow-sm)] border border-sidebar-border/80"
            : "hover:bg-sidebar-accent/70"
        )}
    >
      <MessageSquare
        size={12}
        className={cn(
          "shrink-0 transition-colors duration-150",
          isActive ? "text-primary/80" : "text-muted-foreground/35"
        )}
      />
      <span
        className={cn(
          "flex-1 truncate text-[12px] font-body leading-snug transition-colors duration-150",
          isActive ? "font-medium text-sidebar-foreground" : "text-muted-foreground"
        )}
      >
        {chat.title}
      </span>
      <button
        onClick={(e) => {
          e.stopPropagation();
          onDelete();
        }}
        className="absolute right-2 opacity-0 transition-opacity duration-150 group-hover:opacity-100"
      >
        <Trash2
          size={11}
          className="text-muted-foreground/30 hover:text-destructive transition-colors duration-150"
        />
      </button>
    </div>
  );
}

function groupChatsByDate(chats: Chat[]): [string, Chat[]][] {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const yesterday = new Date(today.getTime() - 86400000);
  const weekAgo = new Date(today.getTime() - 604800000);

  const groups: Record<string, Chat[]> = {
    Today: [],
    Yesterday: [],
    "This Week": [],
    Older: [],
  };

  chats.forEach((chat) => {
    const d = new Date(chat.createdAt);
    if (d >= today) groups["Today"].push(chat);
    else if (d >= yesterday) groups["Yesterday"].push(chat);
    else if (d >= weekAgo) groups["This Week"].push(chat);
    else groups["Older"].push(chat);
  });

  return Object.entries(groups).filter(([, v]) => v.length > 0);
}
