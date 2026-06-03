'use client';

import { useState } from 'react';
import Link from 'next/link';
import type { NewsletterSummary, NewsletterListResponse } from '../types/newsletter';

const PAGE_SIZE = 20;

interface Props {
  initialItems: NewsletterSummary[];
  total: number;
  selectedId: string | null;
}

export function NewsletterListPanel({ initialItems, total, selectedId }: Props) {
  const [items, setItems] = useState<NewsletterSummary[]>(initialItems);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadMore = async () => {
    setLoading(true);
    setError(null);
    try {
      const nextPage = page + 1;
      const res = await fetch(`/api/newsletters?page=${nextPage}&limit=${PAGE_SIZE}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = (await res.json()) as NewsletterListResponse;
      setItems((prev) => [...prev, ...data.data]);
      setPage(nextPage);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar newsletters');
    } finally {
      setLoading(false);
    }
  };

  const hasMore = items.length < total;

  return (
    <div className="flex flex-col h-full">
      <div className="px-4 py-3 border-b border-zinc-200 dark:border-zinc-800">
        <p className="text-base text-zinc-500">{total} newsletters</p>
      </div>

      <ul className="flex-1 overflow-y-auto divide-y divide-zinc-100 dark:divide-zinc-800">
        {items.map((item) => (
          <li key={item.id}>
            <Link
              href={`/newsletters?id=${item.id}`}
              className={`block w-full px-4 py-3 transition-colors hover:bg-zinc-50 dark:hover:bg-zinc-800/60 ${
                selectedId === item.id
                  ? 'bg-indigo-50 dark:bg-indigo-950/40 border-l-2 border-indigo-500'
                  : ''
              }`}
            >
              <p className="text-base font-medium text-zinc-900 dark:text-zinc-100 line-clamp-2 leading-snug">
                {item.subject}
              </p>
              <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400 truncate">{item.sender}</p>
              <p className="text-sm text-zinc-400 dark:text-zinc-500">
                {new Date(item.receivedAt).toLocaleDateString('pt-BR', {
                  day: '2-digit',
                  month: 'short',
                  year: 'numeric',
                })}
              </p>
            </Link>
          </li>
        ))}
      </ul>

      {error && <p className="px-4 py-3 text-base text-red-600 dark:text-red-400">{error}</p>}

      {hasMore && (
        <div className="px-4 py-3 border-t border-zinc-200 dark:border-zinc-800">
          <button
            onClick={loadMore}
            disabled={loading}
            className="w-full text-base text-indigo-600 dark:text-indigo-400 hover:underline disabled:opacity-50"
          >
            {loading ? 'Carregando...' : 'Carregar mais'}
          </button>
        </div>
      )}
    </div>
  );
}
