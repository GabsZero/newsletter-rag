import { createListNewslettersUseCase } from '@/lib/infrastructure/factories/newsletters.factory';
import { DEFAULT_LIMIT } from '@/lib/application/use-cases/list-newsletters.use-case';

export async function GET(request: Request): Promise<Response> {
  const { searchParams } = new URL(request.url);
  const page = Math.max(1, parseInt(searchParams.get('page') ?? '1', 10));
  const limit = parseInt(searchParams.get('limit') ?? String(DEFAULT_LIMIT), 10);

  const useCase = createListNewslettersUseCase();
  const result = await useCase.execute(page, limit);

  return Response.json(result);
}
