import { createGetNewsletterUseCase } from '@/lib/infrastructure/factories/newsletters.factory';
import { NewsletterNotFoundError } from '@/lib/domain/errors/newsletter.errors';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
): Promise<Response> {
  const { id } = await params;

  const useCase = createGetNewsletterUseCase();

  try {
    const newsletter = await useCase.execute(id);
    return Response.json(newsletter);
  } catch (err) {
    if (err instanceof NewsletterNotFoundError) {
      return Response.json(
        { error: { code: 'NOT_FOUND', message: err.message } },
        { status: 404 },
      );
    }
    throw err;
  }
}
