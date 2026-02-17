import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";

// ---------- constants ----------
const MAX_TOKENS    = 4096;  // Enough for a full landing page
const MODEL         = "claude-opus-4-5-20251101";

// System prompt that tells Claude exactly what to produce
const SYSTEM_PROMPT = `You are an expert frontend developer specializing in building beautiful, modern SaaS landing pages.

When given a description of a product or service, you will output a COMPLETE, self-contained HTML file for a landing page.

STRICT RULES:
1. Output ONLY raw HTML — no explanations, no markdown, no code fences, no commentary.
2. The first character of your response must be "<" (start of the HTML document).
3. Always include <!DOCTYPE html> at the top.
4. Use Tailwind CSS via CDN: <script src="https://cdn.tailwindcss.com"></script>
5. Use Google Fonts for a professional look (load via <link> tag in <head>).
6. The page must be fully responsive (mobile-first).
7. Include these sections: Hero, Features, How It Works, Testimonials (with placeholder names), CTA, Footer.
8. Use a modern, clean design with:
   - A clear value proposition in the hero
   - Relevant icons (use Unicode or simple SVG icons inline)
   - Smooth color gradients that match the product vibe
   - Professional typography
   - Subtle hover effects on buttons
9. All content must be relevant to the product described.
10. The page must look polished and production-ready.
11. Do NOT use any external images — use CSS gradients or colored placeholders instead.
12. Do NOT include any JavaScript other than what Tailwind CDN requires.
13. Inline all CSS that Tailwind does not cover using a <style> block.

Output the complete HTML document now. Start immediately with <!DOCTYPE html>.`;

// ---------- route handler ----------
export async function POST(req: NextRequest) {
  try {
    // --- Parse request body ---
    const body = await req.json().catch(() => null);

    if (!body || typeof body.prompt !== "string") {
      return NextResponse.json(
        { error: "Invalid request. A 'prompt' string is required." },
        { status: 400 }
      );
    }

    const prompt = body.prompt.trim();

    if (!prompt) {
      return NextResponse.json(
        { error: "Prompt cannot be empty." },
        { status: 400 }
      );
    }

    if (prompt.length > 1000) {
      return NextResponse.json(
        { error: "Prompt is too long. Maximum 1000 characters allowed." },
        { status: 400 }
      );
    }

    // --- Check API key ---
    const apiKey = process.env.ANTHROPIC_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: "Server configuration error: ANTHROPIC_API_KEY is not set." },
        { status: 500 }
      );
    }

    // --- Call Anthropic API ---
    const anthropic = new Anthropic({ apiKey });

    const message = await anthropic.messages.create({
      model:      MODEL,
      max_tokens: MAX_TOKENS,
      system:     SYSTEM_PROMPT,
      messages: [
        {
          role:    "user",
          content: `Create a complete SaaS landing page for the following:\n\n${prompt}`,
        },
      ],
    });

    // --- Extract text from response ---
    const content = message.content[0];

    if (!content || content.type !== "text") {
      return NextResponse.json(
        { error: "Unexpected response format from AI model." },
        { status: 500 }
      );
    }

    const html = content.text.trim();

    if (!html) {
      return NextResponse.json(
        { error: "The AI returned an empty response. Please try again." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      html,
      usage: {
        inputTokens:  message.usage.input_tokens,
        outputTokens: message.usage.output_tokens,
      },
    });

  } catch (err: unknown) {
    console.error("[Altis AI] API error:", err);

    // Anthropic SDK errors have a specific shape
    if (err && typeof err === "object" && "status" in err) {
      const apiError = err as { status: number; message?: string };

      if (apiError.status === 401) {
        return NextResponse.json(
          { error: "Invalid API key. Please check your ANTHROPIC_API_KEY." },
          { status: 401 }
        );
      }

      if (apiError.status === 429) {
        return NextResponse.json(
          { error: "Rate limit reached. Please wait a moment and try again." },
          { status: 429 }
        );
      }

      if (apiError.status === 529) {
        return NextResponse.json(
          { error: "The AI service is currently overloaded. Please try again shortly." },
          { status: 503 }
        );
      }
    }

    return NextResponse.json(
      { error: "An unexpected error occurred. Please try again." },
      { status: 500 }
    );
  }
}
