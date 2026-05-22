// frontend/src/services/api.ts

import { BACKEND_BASE_URL } from "@/config";

export interface ChatPayload {
  message: string;
  session_id: string;
  mode?: string;
}

export interface ChatResponse {
  response: string;
}

export async function sendChatRequest(
  payload: ChatPayload,
  signal?: AbortSignal
): Promise<ChatResponse> {
  const response = await fetch(`${BACKEND_BASE_URL}/api/chat/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
    signal,
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(errorText || "Backend error");
  }

  return response.json();
}