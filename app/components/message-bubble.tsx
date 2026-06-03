import type { Message } from '../types/chat';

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
        {message.content}
        {message.streaming && !message.error && (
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
