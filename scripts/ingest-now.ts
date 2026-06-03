import 'dotenv/config';
import { createIngestUseCase } from '../lib/infrastructure/factories/ingest.factory';

async function main(): Promise<void> {
  const useCase = createIngestUseCase();
  const result = await useCase.execute();
  process.stdout.write(`Ingestion complete: ${JSON.stringify(result, null, 2)}\n`);
}

main().catch((err: unknown) => {
  process.stderr.write(`Ingestion failed: ${err instanceof Error ? err.message : String(err)}\n`);
  process.exit(1);
});
