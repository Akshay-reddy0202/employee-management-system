import { z } from "zod";

const chatMessageSchema = z.object({
  role: z.enum(["user", "assistant"]),
  text: z.string().trim().min(1).max(4000),
});

const confirmedActionSchema = z.object({
  toolName: z.string().trim().min(1),
  args: z.record(z.string(), z.unknown()).default({}),
});

export const chatSchema = z.object({
  body: z
    .object({
      message: z.string().trim().min(1).max(2000).optional(),
      history: z.array(chatMessageSchema).max(20).default([]),
      confirmedAction: confirmedActionSchema.optional(),
    })
    .refine(
      (data) => Boolean(data.message) || Boolean(data.confirmedAction),
      {
        message: "Either message or confirmedAction must be provided",
      },
    ),
  params: z.object({}).default({}),
  query: z.object({}).default({}),
});

export type ChatRequestBody = z.infer<typeof chatSchema>["body"];
export type ChatHistoryItem = z.infer<typeof chatMessageSchema>;
export type ConfirmedChatAction = z.infer<typeof confirmedActionSchema>;
