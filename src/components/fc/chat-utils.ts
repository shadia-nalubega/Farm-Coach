import type { UIMessage } from "ai";
export const messageText = (m: UIMessage) =>
  m.parts.map((p) => (p.type === "text" ? p.text : "")).join("");
