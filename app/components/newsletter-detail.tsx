import type { Newsletter } from '@/lib/domain/entities/newsletter';

interface Props {
  newsletter: Newsletter;
}

export function NewsletterDetailPanel({ newsletter }: Props) {
  const receivedAt = newsletter.receivedAt.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });

  return (
    <div className="flex flex-col h-full">
      <div className="px-6 py-4 border-b border-zinc-200 dark:border-zinc-800 flex-shrink-0">
        <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100 leading-snug">
          {newsletter.subject}
        </h2>
        <p className="mt-1 text-base text-zinc-500">
          {newsletter.sender} · {receivedAt}
        </p>
      </div>

      <div className="flex-1 overflow-y-auto px-6 py-5">
        <Content newsletter={newsletter} />
      </div>
    </div>
  );
}

function Content({ newsletter }: { newsletter: Newsletter }) {
  if (newsletter.rawHtml) {
    return (
      <iframe
        srcDoc={newsletter.rawHtml}
        sandbox="allow-same-origin"
        className="w-full h-full min-h-[600px] border-0 rounded"
        title={newsletter.subject}
      />
    );
  }

  if (newsletter.plainText) {
    return (
      <pre className="whitespace-pre-wrap font-sans text-base leading-relaxed text-zinc-800 dark:text-zinc-200">
        {newsletter.plainText}
      </pre>
    );
  }

  return <p className="text-base text-zinc-400">Sem conteúdo disponível.</p>;
}
