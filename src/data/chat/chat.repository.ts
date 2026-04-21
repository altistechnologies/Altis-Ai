import type { ChatReply } from "@/domain/chat/types";

export interface ChatRepository {
  sendMessage(prompt: string): Promise<ChatReply>;
}
