export type ChatTurn = { role: "USER" | "ASSISTANT"; content: string };

export type GenerateParams = {
  systemPrompt: string;
  history: ChatTurn[];
  temperature: number;
};

export class AIError extends Error {}