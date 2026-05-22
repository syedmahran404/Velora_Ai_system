// frontend/src/components/velora/ChatInput.tsx
import { useState, KeyboardEvent, useRef, useEffect, ChangeEvent } from "react";
import { useVelora } from "@/context/VeloraContext";
import { Send, Paperclip, Mic } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function ChatInput() {
  const { sendMessage, agentStatus, addSystemMessage, activeChat, createNewChat } = useVelora();

  const [value, setValue] = useState("");
  const [focused, setFocused] = useState(false);
  const [selectedFileName, setSelectedFileName] = useState("");
  const [uploadStatus, setUploadStatus] = useState<"idle" | "uploading" | "uploaded">("idle");

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const uploadStatusTimerRef = useRef<number | null>(null);

  const isDisabled = agentStatus === "thinking";

  const focusInput = () => {
    textareaRef.current?.focus();
  };

  const handleFileUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setSelectedFileName(file.name);
    setUploadStatus("uploading");

    const allowedTypes = [
      "application/pdf",
      "text/plain",
      "text/markdown",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ];

    if (!allowedTypes.includes(file.type)) {
      console.error("Unsupported file type");
      setUploadStatus("idle");
      setSelectedFileName("");
      e.target.value = "";
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await fetch(
        `${import.meta.env.VITE_BACKEND_URL || "http://localhost:8000"}/api/rag/upload`,
        {
          method: "POST",
          body: formData,
        }
      );

      if (!response.ok) throw new Error("Upload failed");

      setUploadStatus("uploaded");

      // ✅ FIX: ensure chat exists
      let chatId = activeChat?.id;

      if (!chatId) {
        chatId = createNewChat();
      }

      // ✅ always add message
      addSystemMessage(chatId, `📄 ${file.name} uploaded`);

      if (uploadStatusTimerRef.current) {
        window.clearTimeout(uploadStatusTimerRef.current);
      }

      uploadStatusTimerRef.current = window.setTimeout(() => {
        setUploadStatus("idle");
      }, 1200);

    } catch (err) {
      console.error("Upload failed:", err);
      setUploadStatus("idle");
      setSelectedFileName("");
    }

    e.target.value = "";
  };

  const handleSend = () => {
    const trimmed = value.trim();
    if (!trimmed || isDisabled) return;

    void sendMessage(trimmed);
    setValue("");
    focusInput();

    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
  };

  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;

    el.style.height = "auto";
    el.style.height = Math.min(el.scrollHeight, 160) + "px";
  }, [value]);

  useEffect(() => {
    if (agentStatus === "online") {
      focusInput();
    }
  }, [agentStatus]);

  useEffect(() => {
    return () => {
      if (uploadStatusTimerRef.current) {
        window.clearTimeout(uploadStatusTimerRef.current);
      }
    };
  }, []);

  const canSend = !!value.trim() && !isDisabled;

  return (
    <div className="border-t border-border/70 bg-card px-4 py-3.5">
      <div className="mx-auto max-w-[680px]">

        <div className="flex items-end gap-1.5 rounded-2xl border bg-background px-3 py-2">

          <input type="file" hidden ref={fileInputRef} onChange={handleFileUpload} />

          <Button onClick={() => fileInputRef.current?.click()}>
            <Paperclip size={14} />
          </Button>

          <textarea
            ref={textareaRef}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask VELORA anything…"
            disabled={isDisabled}
          />

          <button onClick={handleSend} disabled={!canSend}>
            <Send size={12} />
          </button>
        </div>

        {selectedFileName && (
          <div>
            <span>{selectedFileName}</span>
            {uploadStatus === "uploading" && <span>Uploading...</span>}
            {uploadStatus === "uploaded" && <span>Uploaded</span>}
          </div>
        )}

      </div>
    </div>
  );
}