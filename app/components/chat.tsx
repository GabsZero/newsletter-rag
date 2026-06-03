'use client';

import { useEffect, useRef, useState } from 'react';
import { MessageBubble } from './message-bubble';
import { ChatInput } from './chat-input';
import type { Message, StreamEvent } from '../types/chat';

const WELCOME: Message = {
  id: 'welcome',
  role: 'assistant',
  content: 'Olá! Pergunte qualquer coisa sobre suas newsletters. Posso buscar informações nos textos que você já ingeriu.',
};

export function Chat() {
  const [messages, setMessages] = useState<Message[]>([WELCOME]);
  const [isLoading, setIsLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSubmit = async (query: string) => {
    const history = messages
      .filter((m) => m.id !== 'welcome' && !m.streaming && m.content.trim())
      .map((m) => ({ role: m.role, content: m.content }));

    const assistantId = crypto.randomUUID();

    setMessages((prev) => [
      ...prev,
      { id: crypto.randomUUID(), role: 'user', content: query },
      { id: assistantId, role: 'assistant', content: '', streaming: true },
    ]);
    setIsLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query, history }),
      });

      if (!response.ok || !response.body) {
        throw new Error(`HTTP ${response.status}`);
      }

      await readStream(response.body, assistantId);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erro desconhecido';
      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantId
            ? { ...m, content: `Erro: ${message}`, streaming: false, error: true }
            : m,
        ),
      );
    } finally {
      setIsLoading(false);
    }
  };

  const readStream = async (body: ReadableStream<Uint8Array>, assistantId: string) => {
    const reader = body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() ?? '';

      for (const line of lines) {
        if (!line.trim()) continue;
        try {
          const event = JSON.parse(line) as StreamEvent;
          applyEvent(event, assistantId);
        } catch {
          // ignore malformed line
        }
      }
    }

    setMessages((prev) =>
      prev.map((m) => (m.id === assistantId ? { ...m, streaming: false } : m)),
    );
  };

  const applyEvent = (event: StreamEvent, assistantId: string) => {
    if (event.type === 'token') {
      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantId ? { ...m, content: m.content + event.content } : m,
        ),
      );
    } else if (event.type === 'sources') {
      setMessages((prev) =>
        prev.map((m) => (m.id === assistantId ? { ...m, sources: event.data } : m)),
      );
    } else if (event.type === 'error') {
      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantId
            ? { ...m, content: `Erro: ${event.message}`, streaming: false, error: true }
            : m,
        ),
      );
    }
  };

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <header className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 px-6 py-3">
        <p className="text-base text-zinc-500">{messages.length - 1} mensagens nesta sessão</p>
        <button
          onClick={() => setMessages([WELCOME])}
          className="text-base text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300 transition-colors"
        >
          Nova conversa
        </button>
      </header>

      <main className="flex-1 overflow-y-auto px-4 py-6">
        <div className="mx-auto flex max-w-3xl flex-col gap-4">
          {messages.map((message) => (
            <MessageBubble key={message.id} message={message} />
          ))}
          <div ref={bottomRef} />
        </div>
      </main>

      <footer className="border-t border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 px-4 py-4">
        <div className="mx-auto max-w-3xl">
          <ChatInput onSubmit={handleSubmit} disabled={isLoading} />
        </div>
      </footer>
    </div>
  );
}
