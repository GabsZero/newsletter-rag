import { createIngestUseCase } from '@/lib/infrastructure/factories/ingest.factory';

export async function POST(): Promise<Response> {
  try {
    const useCase = createIngestUseCase();
    const result = await useCase.execute();
    return Response.json(result, { status: 200 });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return Response.json(
      { error: { code: 'INGEST_ERROR', message } },
      { status: 500 },
    );
  }
}
