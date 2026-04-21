import Anthropic from "@anthropic-ai/sdk";
import { NextRequest, NextResponse } from "next/server";

const model = process.env.ANTHROPIC_MODEL ?? "claude-sonnet-4-5-20250929";

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);

  if (!body || typeof body.prompt !== "string" || body.prompt.trim().length === 0) {
    return NextResponse.json({ error: "A non-empty prompt is required." }, { status: 400 });
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;

  if (!apiKey) {
    return NextResponse.json({ error: "ANTHROPIC_API_KEY is not configured." }, { status: 500 });
  }

  try {
    const anthropic = new Anthropic({ apiKey });
    const response = await anthropic.messages.create({
      model,
      max_tokens: 600,
      messages: [
        {
          role: "user",
          content: body.prompt,
        },
      ],
      system:
        "You are a concise and helpful assistant for a lightweight GPT-style web application. Keep responses clear and practical.",
    });

    const content = response.content[0];

    if (!content || content.type !== "text") {
      return NextResponse.json({ error: "Unexpected AI response format." }, { status: 502 });
    }

    return NextResponse.json({
      message: {
        id: crypto.randomUUID(),
        role: "assistant",
        content: content.text,
        created_at: new Date().toISOString(),
      },
    });
  } catch (error) {
    if (process.env.NODE_ENV !== "production") {
      console.error("[chat.route]", error);
    }

    return NextResponse.json({ error: "Unable to generate a response right now." }, { status: 500 });
  }
}
