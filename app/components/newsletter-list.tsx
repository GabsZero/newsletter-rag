'use client';

import { useEffect, useState, useCallback } from 'react';
import type { NewsletterSummary, NewsletterListResponse } from '../types/newsletter';

const PAGE_SIZE = 20;

interface Props {
  selectedId: string | null;
  onSelect: (newsletter: NewsletterSummary) => void;
}

export function NewsletterList({ selectedId, onSelect }: Props) {
  const [items, setItems] = useState<NewsletterSummary[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchPage = useCallback(async (pageNumber: number) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/newsletters?page=${pageNumber}&limit=${PAGE_SIZE}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = (await res.json()) as NewsletterListResponse;
      setItems((prev) => (pageNumber === 1 ? data.data : [...prev, ...data.data]));
      setTotal(data.meta.total);
      setPage(pageNumber);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar newsletters');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPage(1);
  }, [fetchPage]);

  const hasMore = items.length < total;

  return (
    <div className="flex flex-col h-full">
      <div className="px-4 py-3 border-b border-zinc-200 dark:border-zinc-800">
        <p className="text-base text-zinc-500">{total} newsletters</p>
      </div>

      <ul className="flex-1 overflow-y-auto divide-y divide-zinc-100 dark:divide-zinc-800">
        {items.map((item) => (
          <li key={item.id}>
            <button
              onClick={() => onSelect(item)}
              className={`w-full text-left px-4 py-3 transition-colors hover:bg-zinc-50 dark:hover:bg-zinc-800/60 ${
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
            </button>
          </li>
        ))}
      </ul>

      {error && (
        <p className="px-4 py-3 text-base text-red-600 dark:text-red-400">{error}</p>
      )}

      {hasMore && (
        <div className="px-4 py-3 border-t border-zinc-200 dark:border-zinc-800">
          <button
            onClick={() => fetchPage(page + 1)}
            disabled={loading}
            className="w-full text-base text-indigo-600 dark:text-indigo-400 hover:underline disabled:opacity-50"
          >
            {loading ? 'Carregando...' : 'Carregar mais'}
          </button>
        </div>
      )}

      {loading && items.length === 0 && (
        <div className="flex-1 flex items-center justify-center">
          <p className="text-base text-zinc-400">Carregando...</p>
        </div>
      )}
    </div>
  );
}
