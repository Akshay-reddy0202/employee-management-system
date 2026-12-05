export type ChatRole = 'user' | 'assistant';

export interface ChatMessage {
  role: ChatRole;
  text: string;
}

export interface PendingAction {
  toolName: string;
  args: Record<string, unknown>;
  summary: string;
}

export interface ConfirmedChatAction {
  toolName: string;
  args: Record<string, unknown>;
}

export interface ChatRequest {
  message?: string;
  history: ChatMessage[];
  confirmedAction?: ConfirmedChatAction;
}

export interface ChatResponse {
  reply: string;
  pendingAction?: PendingAction;
}
