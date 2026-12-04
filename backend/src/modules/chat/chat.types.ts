export type PendingAction = {
  toolName: string;
  args: Record<string, unknown>;
  summary: string;
};

export type ChatResponseData = {
  reply: string;
  pendingAction?: PendingAction;
};

export type ToolExecutionResult = {
  isError: boolean;
  output: unknown;
  textOutput: string;
};
