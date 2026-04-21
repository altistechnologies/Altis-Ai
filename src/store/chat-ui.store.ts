import { create } from "zustand";
import type { ChatMessage } from "@/domain/chat/types";

interface ChatUiState {
  messages: ChatMessage[];
  input: string;
  setInput: (value: string) => void;
  appendMessage: (message: ChatMessage) => void;
  clearConversation: () => void;
}

const initialAssistantMessage: ChatMessage = {
  id: "welcome-message",
  role: "assistant",
  content: "Hi! I’m Altis GPT. Ask me to brainstorm, draft, or explain anything.",
  createdAt: new Date(0).toISOString(),
};

export const useChatUiStore = create<ChatUiState>((set) => ({
  messages: [initialAssistantMessage],
  input: "",
  setInput: (value) => set({ input: value }),
  appendMessage: (message) =>
    set((state) => ({
      messages: [...state.messages, message],
    })),
  clearConversation: () => set({ messages: [initialAssistantMessage], input: "" }),
}));
