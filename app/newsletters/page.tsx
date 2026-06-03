import { createGetNewsletterUseCase, createListNewslettersUseCase } from '@/lib/infrastructure/factories/newsletters.factory';
import { NewsletterNotFoundError } from '@/lib/domain/errors/newsletter.errors';
import type { Newsletter } from '@/lib/domain/entities/newsletter';
import type { NewsletterSummary } from '../types/newsletter';
import { NewsletterListPanel } from '../components/newsletter-list';
import { NewsletterDetailPanel } from '../components/newsletter-detail';

const PAGE_SIZE = 20;

export default async function NewslettersPage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string }>;
}) {
  const { id } = await searchParams;

  const { data, meta } = await createListNewslettersUseCase().execute(1, PAGE_SIZE);

  const summaries: NewsletterSummary[] = data.map((n) => ({
    id: n.id,
    sender: n.sender,
    subject: n.subject,
    receivedAt: n.receivedAt.toISOString(),
    createdAt: n.createdAt.toISOString(),
  }));

  let detail: Newsletter | null = null;
  if (id) {
    try {
      detail = await createGetNewsletterUseCase().execute(id);
    } catch (err) {
      if (!(err instanceof NewsletterNotFoundError)) throw err;
    }
  }

  return (
    <div className="flex flex-1 overflow-hidden">
      <aside className="w-80 flex-shrink-0 border-r border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 overflow-hidden flex flex-col">
        <NewsletterListPanel initialItems={summaries} total={meta.total} selectedId={id ?? null} />
      </aside>

      <main className="flex-1 overflow-hidden bg-white dark:bg-zinc-950">
        {detail ? (
          <NewsletterDetailPanel newsletter={detail} />
        ) : (
          <div className="h-full flex items-center justify-center">
            <p className="text-base text-zinc-400">Selecione uma newsletter para ler</p>
          </div>
        )}
      </main>
    </div>
  );
}
