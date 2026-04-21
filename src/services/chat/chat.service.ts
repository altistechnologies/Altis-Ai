import type { ChatReply } from "@/domain/chat/types";
import type { ChatRepository } from "@/data/chat/chat.repository";
import { httpClient, type HttpClient } from "@/lib/http/http-client";

interface ChatReplyDto {
  id: string;
  role: "assistant";
  content: string;
  created_at: string;
}

interface SendMessageResponseDto {
  message: ChatReplyDto;
}

class ApiChatRepository implements ChatRepository {
  constructor(private readonly client: HttpClient) {}

  async sendMessage(prompt: string): Promise<ChatReply> {
    const dto = await this.client.post<SendMessageResponseDto, { prompt: string }>("/api/chat", { prompt });

    return {
      message: {
        id: dto.message.id,
        role: dto.message.role,
        content: dto.message.content,
        createdAt: dto.message.created_at,
      },
    };
  }
}

export const chatRepository: ChatRepository = new ApiChatRepository(httpClient);
