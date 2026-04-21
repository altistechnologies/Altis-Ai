"use client";

import { useMutation } from "@tanstack/react-query";
import { chatRepository } from "@/services/chat/chat.service";
import { useChatUiStore } from "@/store/chat-ui.store";
import type { ChatMessage } from "@/domain/chat/types";

const createUserMessage = (content: string): ChatMessage => ({
  id: crypto.randomUUID(),
  role: "user",
  content,
  createdAt: new Date().toISOString(),
});

export function useChat() {
  const { messages, input, setInput, appendMessage, clearConversation } = useChatUiStore();

  const mutation = useMutation({
    mutationFn: async (prompt: string) => chatRepository.sendMessage(prompt),
    onSuccess: (reply) => {
      appendMessage(reply.message);
    },
  });

  const submit = async () => {
    const content = input.trim();

    if (!content || mutation.isPending) {
      return;
    }

    appendMessage(createUserMessage(content));
    setInput("");
    await mutation.mutateAsync(content);
  };

  return {
    messages,
    input,
    isLoading: mutation.isPending,
    error: mutation.error?.message ?? "",
    setInput,
    submit,
    clearConversation,
  };
}
