export type Modality = "INDOOR" | "BEACH" | "COMPARE";

export type ConversationItem = {
  id: string;
  title: string;
  modality: Modality;
  updatedAt: string;
};

export type MessageItem = {
  id: string;
  role: "USER" | "ASSISTANT";
  content: string;
  createdAt: string;
};