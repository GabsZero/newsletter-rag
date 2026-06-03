'use client';

import { useEffect, useState } from 'react';
import type { Message } from '../types/chat';

const LOADING_MESSAGES = [
  'Garimpando ouro nas newsletters...',
  'Capturando os dados com a Pokébola...',
  'Mineirando o conteúdo das newsletters...',
  'Consultando o oráculo das newsletters...',
  'Destilando conhecimento do caos da caixa de entrada...',
  'Procurando agulha no palheiro de e-mails...',
  'Pedindo ajuda ao Gandalf dos newsletters...',
  'Compilando sabedoria da caixa de spam não lida...',
  'Perguntando pro ChatGPT (mentira, sou o Claude)...',
  'Lendo 47 newsletters pra te dar uma resposta decente...',
];

const ROTATION_INTERVAL_MS = 3_000;

function LoadingIndicator() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(
      () => setIndex((prev) => (prev + 1) % LOADING_MESSAGES.length),
      ROTATION_INTERVAL_MS,
    );
    return () => clearInterval(timer);
  }, []);

  return (
    <span className="italic opacity-70">
      {LOADING_MESSAGES[index]}
      <span className="ml-0.5 inline-block animate-pulse">▊</span>
    </span>
  );
}

interface Props {
  message: Message;
}

export function MessageBubble({ message }: Props) {
  const isUser = message.role === 'user';

  return (
    <div className={`flex flex-col gap-2 ${isUser ? 'items-end' : 'items-start'}`}>
      <div
        className={`max-w-[80%] rounded-2xl px-5 py-4 text-base leading-relaxed whitespace-pre-wrap break-words ${
          isUser
            ? 'bg-indigo-600 text-white rounded-br-sm'
            : 'bg-zinc-100 text-zinc-900 dark:bg-zinc-800 dark:text-zinc-100 rounded-bl-sm'
        } ${message.error ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' : ''}`}
      >
        {message.streaming && !message.error && !message.content
          ? <LoadingIndicator />
          : message.content}
        {message.streaming && !message.error && message.content && (
          <span className="ml-0.5 inline-block animate-pulse text-current opacity-70">▊</span>
        )}
      </div>

      {message.sources && message.sources.length > 0 && (
        <div className="max-w-[80%] rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2">
          <p className="mb-1.5 text-sm font-medium uppercase tracking-wide text-zinc-400 dark:text-zinc-500">
            Sources
          </p>
          <ul className="flex flex-col gap-1">
            {message.sources.map((source, i) => (
              <li key={i} className="text-sm text-zinc-600 dark:text-zinc-400">
                <span className="font-medium text-zinc-800 dark:text-zinc-200">{source.subject}</span>
                {' · '}
                {source.sender}
                {' · '}
                {new Date(source.receivedAt).toLocaleDateString('pt-BR', {
                  day: '2-digit',
                  month: 'short',
                  year: 'numeric',
                })}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
