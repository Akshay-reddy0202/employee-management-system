import type { FunctionDeclaration } from "@google/genai";
import type {
  CallToolResult,
  Client,
  Tool,
} from "@modelcontextprotocol/client";
import type { ToolExecutionResult } from "./chat.types.js";

export const MUTATING_TOOLS = new Set([
  "update_employee",
  "create_department",
  "update_department",
  "delete_department",
  "create_designation",
  "update_designation",
  "update_my_profile",
]);

export const convertMcpToolsToGemini = (
  tools: Tool[],
): FunctionDeclaration[] => {
  return tools.map((tool) => {
    const { $schema: _, ...parametersJsonSchema } = tool.inputSchema;

    return {
      name: tool.name,
      description: tool.description,
      parametersJsonSchema,
    };
  });
};

export const formatMcpContent = (
  content: CallToolResult["content"],
): string => {
  return content
    .map((item) => {
      if (item.type === "text") {
        return item.text;
      }
      if (item.type === "resource") {
        return "text" in item.resource
          ? item.resource.text
          : `[Resource: ${item.resource.uri}]`;
      }
      if (item.type === "resource_link") {
        return `[Resource link: ${item.uri}]`;
      }
      if (item.type === "image" || item.type === "audio") {
        return `[${item.type}: ${item.mimeType}]`;
      }
      return "[Unsupported content]";
    })
    .join("\n");
};

export const formatActionSummary = (
  toolName: string,
  args: Record<string, unknown>,
): string => {
  const formattedArgs = Object.entries(args)
    .map(([key, value]) => `${key}: ${JSON.stringify(value)}`)
    .join(", ");

  return formattedArgs ? `${toolName} (${formattedArgs})` : toolName;
};

export const buildSystemInstruction = (userRole: string): string => {
  return [
    "You are an assistant for the Employee Management System (EMS).",
    `The authenticated user's role is "${userRole}".`,
    "Always use the provided EMS tools to fetch or modify real data. Never invent employee, department, designation, or dashboard data.",
    "If a tool returns a permission error (403) or validation error, explain it clearly to the user.",
    "Keep responses concise, accurate, and easy to read.",
  ].join(" ");
};

export const executeMcpTool = async (
  mcpClient: Client,
  toolName: string,
  args: Record<string, unknown>,
): Promise<ToolExecutionResult> => {
  const toolResult = await mcpClient.callTool({
    name: toolName,
    arguments: args,
  });

  const textOutput = formatMcpContent(toolResult.content);

  return {
    isError: Boolean(toolResult.isError),
    output: toolResult.isError
      ? textOutput || "Tool execution failed"
      : (toolResult.structuredContent ?? textOutput),
    textOutput,
  };
};
