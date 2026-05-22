// frontend/src/context/VeloraContext.tsx

import { createContext, useContext, useState, ReactNode } from "react";

export interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
  suggestions?: string[];
}

export interface Chat {
  id: string;
  title: string;
  messages: Message[];
  createdAt: Date;
}

type AgentStatus = "online" | "thinking" | "processing";

interface VeloraContextType {
  chats: Chat[];
  activeChat: Chat | null;
  agentStatus: AgentStatus;
  darkMode: boolean;
  memoryActive: boolean;
  selectedMode: "student" | "developer" | "advanced";
  sidebarOpen: boolean;
  setDarkMode: (v: boolean) => void;
  setMemoryActive: (v: boolean) => void;
  setSelectedMode: (mode: "student" | "developer" | "advanced") => void;
  setSidebarOpen: (v: boolean) => void;
  createNewChat: () => string;
  selectChat: (id: string) => void;
  deleteChat: (id: string) => void;
  sendMessage: (content: string) => Promise<void>;
  addSystemMessage: (chatId: string, content: string) => void;
}

const VeloraContext = createContext<VeloraContextType | null>(null);

export const useVelora = () => {
  const ctx = useContext(VeloraContext);
  if (!ctx) throw new Error("useVelora must be used within VeloraProvider");
  return ctx;
};

const generateId = () => crypto.randomUUID();

type SseEvent = {
  event: string;
  data: unknown;
};

const parseSseEvent = (rawEvent: string): SseEvent | null => {
  const lines = rawEvent.split("\n");
  let event = "message";
  const dataLines: string[] = [];

  for (const line of lines) {
    if (line.startsWith("event:")) {
      event = line.slice(6).trim();
    } else if (line.startsWith("data:")) {
      dataLines.push(line.slice(5).trimStart());
    }
  }

  if (dataLines.length === 0) return null;

  const rawData = dataLines.join("\n");
  try {
    return { event, data: JSON.parse(rawData) };
  } catch {
    return null;
  }
};

const FALLBACK_ERROR_MESSAGE = "Something went wrong. Please try again.";
const FALLBACK_SUGGESTIONS = [
  "Explain this simply",
  "Give a practical example",
  "Summarize the key points",
  "Make this much shorter",
];

const normalizeMode = (
  rawMode: string
): "student" | "developer" | "advanced" => {
  const normalized = rawMode.trim().toLowerCase();
  if (normalized === "student" || normalized === "developer" || normalized === "advanced") {
    return normalized;
  }
  return "developer";
};

const sanitizeSuggestions = (items: unknown): string[] => {
  if (!Array.isArray(items)) return [];

  const unique = new Set<string>();
  const cleaned: string[] = [];

  for (const item of items) {
    if (typeof item !== "string") continue;
    const value = item.trim().replace(/\s+/g, " ");
    const words = value.split(" ").filter(Boolean).length;
    if (words < 3 || words > 6) continue;
    const dedupeKey = value.toLowerCase();
    if (unique.has(dedupeKey)) continue;
    unique.add(dedupeKey);
    cleaned.push(value);
    if (cleaned.length === 3) break;
  }

  if (cleaned.length > 0) return cleaned;
  return FALLBACK_SUGGESTIONS.slice(0, 3);
};

export function VeloraProvider({ children }: { children: ReactNode }) {
  const [chats, setChats] = useState<Chat[]>([]);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [agentStatus, setAgentStatus] = useState<AgentStatus>("online");
  const [darkMode, setDarkMode] = useState(false);
  const [memoryActive, setMemoryActive] = useState(true);
  const [selectedMode, setSelectedMode] = useState<"student" | "developer" | "advanced">("developer");
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const activeChat = chats.find((c) => c.id === activeChatId) || null;

  const createNewChat = (): string => {
    const id = generateId();
    const newChat: Chat = {
      id,
      title: "New Chat",
      messages: [],
      createdAt: new Date(),
    };
    setChats((prev) => [newChat, ...prev]);
    setActiveChatId(id);
    return id;
  };

  const selectChat = (id: string) => setActiveChatId(id);

  const deleteChat = (id: string) => {
    setChats((prev) => prev.filter((c) => c.id !== id));
    if (activeChatId === id) setActiveChatId(null);
  };
  const addSystemMessage = (chatId: string, content: string) => {
    const message: Message = {
      id: generateId(),
      role: "user",
      content,
      timestamp: new Date(),
    };

    setChats((prev) => {
      const chatExists = prev.some((c) => c.id === chatId);

      // ✅ If chat exists → append message
      if (chatExists) {
        return prev.map((c) =>
          c.id === chatId
            ? { ...c, messages: [...c.messages, message] }
            : c
        );
      }

      // ✅ If chat NOT yet in state → create + add message safely
      return [
        {
          id: chatId,
          title: "New Chat",
          messages: [message],
          createdAt: new Date(),
        },
        ...prev,
      ];
    });
  };


  const sendMessage = async (content: string) => {
    let chatId = activeChatId;

    if (!chatId) {
      chatId = createNewChat();
    }

    const userMsg: Message = {
      id: generateId(),
      role: "user",
      content,
      timestamp: new Date(),
    };
    const assistantMsgId = generateId();
    const assistantMsg: Message = {
      id: assistantMsgId,
      role: "assistant",
      content: "",
      timestamp: new Date(),
    };

    setChats((prev) =>
      prev.map((c) =>
        c.id === chatId
          ? {
              ...c,
              messages: [...c.messages, userMsg, assistantMsg],
              title:
                c.messages.length === 0
                  ? content.slice(0, 40)
                  : c.title,
            }
          : c
      )
    );

    setAgentStatus("thinking");

    try {
      const response = await fetch(`${import.meta.env.VITE_BACKEND_URL || "http://localhost:8000"}/api/chat/stream`,{
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: content,
          session_id: chatId,
          mode: selectedMode,
          memory_active: memoryActive,
        }),
      }
    );

    if (!response.ok || !response.body) {
      throw new Error("Streaming failed");
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();

    let buffer = "";
    let fullText = "";
    let completedText: string | null = null;
    let completedSuggestions: string[] = [];
    let streamEndedWithError = false;

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const parts = buffer.split("\n\n");

      // keep last incomplete chunk safely
      buffer = parts.length > 0 ? parts[parts.length - 1] : "";

      // process only complete events
      const completeParts = parts.slice(0, -1);

      for (const rawEvent of completeParts) {
        const parsed = parseSseEvent(rawEvent);
        if (!parsed) continue;

        if (parsed.event === "token") {
          const tokenContent =
            typeof parsed.data === "object" &&
            parsed.data !== null &&
            "content" in parsed.data &&
            typeof (parsed.data as { content?: unknown }).content === "string"
              ? (parsed.data as { content: string }).content
              : "";

          if (!tokenContent) continue;

          fullText += tokenContent;
          setAgentStatus("online");

          setChats((prev) =>
            prev.map((c) =>
              c.id === chatId
                ? {
                    ...c,
                    messages: c.messages.map((m) =>
                      m.id === assistantMsgId ? { ...m, content: fullText } : m
                    ),
                  }
                : c
            )
          );
        } else if (parsed.event === "complete") {
          if (typeof parsed.data === "object" && parsed.data !== null) {
            const payload = parsed.data as {
              full_response?: unknown;
              suggestions?: unknown;
            };
            completedText =
              typeof payload.full_response === "string"
                ? payload.full_response
                : null;
            completedSuggestions = sanitizeSuggestions(payload.suggestions);
          }
        } else if (parsed.event === "error") {
          streamEndedWithError = true;
          completedText = FALLBACK_ERROR_MESSAGE;
          completedSuggestions = [];
          break;
        }
      }
      if (streamEndedWithError) break;
    }
   
    const finalText =
    completedText && completedText.trim().length > 0
      ? completedText
      : fullText && fullText.trim().length > 0
      ? fullText
      : FALLBACK_ERROR_MESSAGE;
    setChats((prev) =>
      prev.map((c) =>
        c.id === chatId
          ? {
              ...c,
              messages: c.messages.map((m) =>
                m.id === assistantMsgId
                  ? {
                      ...m,
                      content: finalText,
                      suggestions: completedSuggestions,
                    }
                  : m
              ),
            }
          : c
      )
    );
  } catch (error) {
    console.error("VELORA Stream Error:", error);
    setChats((prev) =>
      prev.map((c) =>
        c.id === chatId
          ? {
              ...c,
              messages: c.messages.map((m) =>
                m.id === assistantMsgId
                  ? { ...m, content: FALLBACK_ERROR_MESSAGE, suggestions: [] }
                  : m
              ),
            }
          : c
      )
    );
  }

  setAgentStatus("online");
};

  return (
    <VeloraContext.Provider
      value={{
        chats,
        activeChat,
        agentStatus,
        darkMode,
        memoryActive,
        selectedMode,
        sidebarOpen,
        setDarkMode,
        setMemoryActive,
        setSelectedMode,
        setSidebarOpen,
        createNewChat,
        selectChat,
        deleteChat,
        sendMessage,
        addSystemMessage,
      }}
    >
      {children}
    </VeloraContext.Provider>
  );
}