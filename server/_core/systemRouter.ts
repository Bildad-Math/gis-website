import { z } from "zod";
import { notifyOwner } from "./notification";
import { adminProcedure, publicProcedure, router } from "./trpc";
import { invokeLLM } from "./llm";

const agentMessageSchema = z.object({
  role: z.enum(["system", "user", "assistant"]),
  content: z.string().min(1).max(8000),
});

export const systemRouter = router({
  health: publicProcedure
    .input(
      z.object({
        timestamp: z.number().min(0, "timestamp cannot be negative"),
      })
    )
    .query(() => ({
      ok: true,
    })),

  notifyOwner: adminProcedure
    .input(
      z.object({
        title: z.string().min(1, "title is required"),
        content: z.string().min(1, "content is required"),
      })
    )
    .mutation(async ({ input }) => {
      const delivered = await notifyOwner(input);
      return {
        success: delivered,
      } as const;
    }),

  agentChat: adminProcedure
    .input(
      z.object({
        systemPrompt: z.string().max(4000).optional(),
        messages: z.array(agentMessageSchema).min(1).max(20),
      })
    )
    .mutation(async ({ input }) => {
      const normalizedMessages = [
        ...(input.systemPrompt
          ? [{ role: "system" as const, content: input.systemPrompt.trim() }]
          : []),
        ...input.messages,
      ];

      const result = await invokeLLM({
        messages: normalizedMessages,
      });

      const content = result.choices[0]?.message?.content;
      const reply =
        typeof content === "string"
          ? content
          : Array.isArray(content)
            ? content
                .filter(
                  (part): part is { type: "text"; text: string } =>
                    typeof part === "object" &&
                    part !== null &&
                    "type" in part &&
                    part.type === "text" &&
                    "text" in part &&
                    typeof part.text === "string"
                )
                .map((part) => part.text)
                .join("\n")
            : "";

      return {
        reply,
        model: result.model,
      } as const;
    }),
});
