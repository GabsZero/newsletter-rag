'use client';

import { useEffect, useState } from 'react';
import type { NewsletterSummary, NewsletterDetail } from '../types/newsletter';

interface Props {
  summary: NewsletterSummary;
}

export function NewsletterDetailPanel({ summary }: Props) {
  const [detail, setDetail] = useState<NewsletterDetail | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setDetail(null);
    setError(null);
    setLoading(true);

    fetch(`/api/newsletters/${summary.id}`)
      .then(async (res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<NewsletterDetail>;
      })
      .then((data) => {
        if (!cancelled) setDetail(data);
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Erro ao carregar');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [summary.id]);

  const receivedAt = new Date(summary.receivedAt).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });

  return (
    <div className="flex flex-col h-full">
      <div className="px-6 py-4 border-b border-zinc-200 dark:border-zinc-800 flex-shrink-0">
        <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100 leading-snug">
          {summary.subject}
        </h2>
        <p className="mt-1 text-base text-zinc-500">
          {summary.sender} · {receivedAt}
        </p>
      </div>

      <div className="flex-1 overflow-y-auto px-6 py-5">
        {loading && (
          <p className="text-base text-zinc-400">Carregando conteúdo...</p>
        )}
        {error && (
          <p className="text-base text-red-600 dark:text-red-400">{error}</p>
        )}
        {detail && !loading && (
          <Content detail={detail} />
        )}
      </div>
    </div>
  );
}

function Content({ detail }: { detail: NewsletterDetail }) {
  if (detail.plainText) {
    return (
      <pre className="whitespace-pre-wrap font-sans text-base leading-relaxed text-zinc-800 dark:text-zinc-200">
        {detail.plainText}
      </pre>
    );
  }

  if (detail.rawHtml) {
    return (
      <iframe
        srcDoc={detail.rawHtml}
        sandbox="allow-same-origin"
        className="w-full h-full min-h-[600px] border-0 rounded"
        title={detail.subject}
      />
    );
  }

  return <p className="text-base text-zinc-400">Sem conteúdo disponível.</p>;
}
