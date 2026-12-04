import { GoogleGenAI, type Content, type Part } from "@google/genai";
import {
  Client,
  StreamableHTTPClientTransport,
} from "@modelcontextprotocol/client";
import { env } from "../../config/env.js";
import { AppError } from "../../utils/app.error.js";
import {
  MUTATING_TOOLS,
  buildSystemInstruction,
  convertMcpToolsToGemini,
  executeMcpTool,
  formatActionSummary,
} from "./chat.helpers.js";
import type { ChatRequestBody } from "./chat.schema.js";
import type { ChatResponseData } from "./chat.types.js";

const MAX_TOOL_ROUNDS = 5;

const gemini = new GoogleGenAI({
  apiKey: env.GEMINI_API_KEY,
  apiVersion: "v1beta",
});

export const processChatRequest = async (
  payload: ChatRequestBody,
  authorizationHeader: string,
  userRole: string,
): Promise<ChatResponseData> => {
  const mcpClient = new Client({
    name: "ems-backend-chat-client",
    version: "1.0.0",
  });

  const transport = new StreamableHTTPClientTransport(
    new URL(env.MCP_SERVER_URL),
    {
      requestInit: {
        headers: {
          Authorization: authorizationHeader,
        },
      },
    },
  );

  try {
    try {
      await mcpClient.connect(transport);
    } catch (error) {
      console.error("Failed to connect to EMS MCP server:", error);
      throw new AppError(
        "Assistant service is temporarily unavailable. Ensure the MCP server is running.",
        502,
      );
    }

    const { tools } = await mcpClient.listTools();
    const allowedToolNames = new Set(tools.map((tool) => tool.name));
    const functionDeclarations = convertMcpToolsToGemini(tools);
    const systemInstruction = buildSystemInstruction(userRole);

    if (payload.confirmedAction) {
      const { toolName, args } = payload.confirmedAction;

      if (!allowedToolNames.has(toolName)) {
        throw new AppError(`Tool "${toolName}" is not available.`, 400);
      }

      const result = await executeMcpTool(mcpClient, toolName, args);

      if (result.isError) {
        return {
          reply: `Action failed: ${result.textOutput || "Unable to complete the requested change."}`,
        };
      }

      const summaryResponse = await gemini.models.generateContent({
        model: env.GEMINI_MODEL,
        contents: [
          {
            role: "user",
            parts: [
              {
                text: `Summarize the result of running "${toolName}" concisely for the user:\n${JSON.stringify(result.output)}`,
              },
            ],
          },
        ],
        config: { systemInstruction },
      });

      return {
        reply:
          summaryResponse.text ??
          `Completed ${formatActionSummary(toolName, args)}.`,
      };
    }

    const contents: Content[] = payload.history.map((item) => ({
      role: item.role === "assistant" ? "model" : "user",
      parts: [{ text: item.text }],
    }));

    if (payload.message) {
      contents.push({
        role: "user",
        parts: [{ text: payload.message }],
      });
    }

    for (let round = 0; round < MAX_TOOL_ROUNDS; round++) {
      const response = await gemini.models.generateContent({
        model: env.GEMINI_MODEL,
        contents,
        config: {
          systemInstruction,
          tools: [{ functionDeclarations }],
        },
      });

      const candidateContent = response.candidates?.[0]?.content;
      if (candidateContent) {
        contents.push(candidateContent);
      }

      const functionCalls = response.functionCalls;
      if (!functionCalls || functionCalls.length === 0) {
        return {
          reply: response.text ?? "No response generated.",
        };
      }

      const pendingMutatingCall = functionCalls.find(
        (call) => call.name && MUTATING_TOOLS.has(call.name),
      );

      if (pendingMutatingCall && pendingMutatingCall.name) {
        const args =
          (pendingMutatingCall.args as Record<string, unknown> | undefined) ??
          {};

        return {
          reply: `Please confirm whether you want me to execute: ${formatActionSummary(pendingMutatingCall.name, args)}`,
          pendingAction: {
            toolName: pendingMutatingCall.name,
            args,
            summary: formatActionSummary(pendingMutatingCall.name, args),
          },
        };
      }

      const responseParts: Part[] = [];

      for (const call of functionCalls) {
        if (!call.name) {
          throw new AppError(
            "Assistant returned a malformed tool call without a name.",
            502,
          );
        }

        if (!allowedToolNames.has(call.name)) {
          responseParts.push({
            functionResponse: {
              id: call.id,
              name: call.name,
              response: {
                error: `Tool "${call.name}" is not available on this MCP server.`,
              },
            },
          });
          continue;
        }

        const args =
          (call.args as Record<string, unknown> | undefined) ?? {};
        const toolResult = await executeMcpTool(mcpClient, call.name, args);

        responseParts.push({
          functionResponse: {
            id: call.id,
            name: call.name,
            response: toolResult.isError
              ? { error: toolResult.output }
              : { output: toolResult.output },
          },
        });
      }

      contents.push({
        role: "user",
        parts: responseParts,
      });
    }

    throw new AppError(
      `Exceeded maximum tool-calling rounds (${MAX_TOOL_ROUNDS}) without a final response.`,
      502,
    );
  } finally {
    await mcpClient.close().catch(() => {});
  }
};
