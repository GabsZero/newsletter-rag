'use client';

import { useState } from 'react';
import { NewsletterList } from './newsletter-list';
import { NewsletterDetailPanel } from './newsletter-detail';
import type { NewsletterSummary } from '../types/newsletter';

export function NewslettersView() {
  const [selected, setSelected] = useState<NewsletterSummary | null>(null);

  return (
    <div className="flex flex-1 overflow-hidden">
      <aside className="w-80 flex-shrink-0 border-r border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 overflow-hidden flex flex-col">
        <NewsletterList selectedId={selected?.id ?? null} onSelect={setSelected} />
      </aside>

      <main className="flex-1 overflow-hidden bg-white dark:bg-zinc-950">
        {selected ? (
          <NewsletterDetailPanel summary={selected} />
        ) : (
          <div className="h-full flex items-center justify-center">
            <p className="text-base text-zinc-400">Selecione uma newsletter para ler</p>
          </div>
        )}
      </main>
    </div>
  );
}
