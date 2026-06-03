import type { ChatMessage } from '@/lib/domain/value-objects/chat-message';
import { createChatUseCase } from '@/lib/infrastructure/factories/chat.factory';

export async function POST(request: Request): Promise<Response> {
  const { query, history = [] } = (await request.json()) as {
    query: string;
    history: ChatMessage[];
  };

  if (!query?.trim()) {
    return Response.json(
      { error: { code: 'INVALID_INPUT', message: 'query is required' } },
      { status: 400 },
    );
  }

  const useCase = createChatUseCase();
  const generator = useCase.execute(query, history);
  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      try {
        for await (const event of generator) {
          controller.enqueue(encoder.encode(JSON.stringify(event) + '\n'));
        }
        controller.close();
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Unknown error';
        controller.enqueue(
          encoder.encode(
            JSON.stringify({ type: 'error', message }) + '\n',
          ),
        );
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: { 'Content-Type': 'application/x-ndjson; charset=utf-8' },
  });
}
