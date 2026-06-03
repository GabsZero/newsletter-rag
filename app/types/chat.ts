export interface ChatSource {
  subject: string;
  sender: string;
  receivedAt: string;
}

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  sources?: ChatSource[];
  streaming?: boolean;
  error?: boolean;
}

export type StreamEvent =
  | { type: 'token'; content: string }
  | { type: 'sources'; data: ChatSource[] }
  | { type: 'error'; message: string };
