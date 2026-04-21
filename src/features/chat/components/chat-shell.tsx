"use client";

import { FormEvent } from "react";
import { useChat } from "@/features/chat/hooks/use-chat";

function MessageBubble({ role, content }: { role: "user" | "assistant"; content: string }) {
  const isUser = role === "user";

  return (
    <li className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
      <article
        className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-sm ${
          isUser
            ? "bg-brand-600 text-white"
            : "bg-surface-200 text-foreground border border-border-subtle"
        }`}
      >
        {content}
      </article>
    </li>
  );
}

export function ChatShell() {
  const { messages, input, isLoading, error, setInput, submit, clearConversation } = useChat();

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    await submit();
  };

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-4xl flex-col gap-4 px-4 py-6 sm:px-6">
      <header className="flex items-center justify-between rounded-2xl border border-border-subtle bg-surface-100 px-4 py-3">
        <div>
          <h1 className="text-lg font-semibold text-foreground">Altis GPT</h1>
          <p className="text-xs text-foreground-muted">Small production-ready GPT web app foundation</p>
        </div>
        <button
          type="button"
          className="rounded-lg border border-border-subtle px-3 py-2 text-xs font-medium text-foreground-muted transition hover:bg-surface-200"
          onClick={clearConversation}
        >
          Reset
        </button>
      </header>

      <section aria-live="polite" className="flex-1 rounded-2xl border border-border-subtle bg-surface-100 p-4">
        <ul className="flex min-h-[50vh] flex-col gap-3">
          {messages.map((message) => (
            <MessageBubble key={message.id} role={message.role} content={message.content} />
          ))}
          {isLoading ? (
            <li className="text-xs text-foreground-muted">Thinking…</li>
          ) : null}
        </ul>
      </section>

      {error ? <p className="rounded-lg bg-error-soft px-3 py-2 text-sm text-error">{error}</p> : null}

      <form className="flex flex-col gap-2" onSubmit={handleSubmit}>
        <label htmlFor="chat-input" className="text-sm font-medium text-foreground">
          Message
        </label>
        <textarea
          id="chat-input"
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder="Ask Altis GPT anything..."
          className="min-h-28 rounded-xl border border-border-subtle bg-surface-100 px-4 py-3 text-sm text-foreground outline-none ring-brand-400 transition focus:ring"
        />
        <button
          type="submit"
          disabled={isLoading}
          className="self-end rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-500 disabled:cursor-not-allowed disabled:opacity-60"
        >
          Send
        </button>
      </form>
    </main>
  );
}
