import { createOpenAI } from "@ai-sdk/openai";
import { streamText, type ModelMessage } from "ai";

const GEMINI_OPENAI_COMPATIBLE_BASE_URL =
  "https://generativelanguage.googleapis.com/v1beta/openai";
const GEMINI_CHAT_MODEL = "gemini-3.8-flash";

export function createGeminiCall(
  request: Request,
  apiKey: string,
  messages: ModelMessage[],
  system?: string,
) {
  const gemini = createOpenAI({
    name: "gemini",
    baseURL: GEMINI_OPENAI_COMPATIBLE_BASE_URL,
    apiKey,
  });

  return streamText({
    model: gemini.chat(GEMINI_CHAT_MODEL),
    ...(system ? { system } : {}),
    messages,
    abortSignal: request.signal,
  }).toUIMessageStreamResponse({ sendReasoning: true });
}
