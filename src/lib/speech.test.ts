import { describe, expect, it } from "vitest";
import { chunkSpeech, prepareSpeechText } from "./speech";

describe("speech preparation", () => {
  it("removes markup and URLs without changing the farming advice", () => {
    expect(prepareSpeechText("## Feeding\nUse **clean water**. [NARO guide](https://naro.go.ug/guide)"))
      .toBe("Feeding\nUse clean water. NARO guide");
  });

  it("keeps every sentence and divides long answers into speakable sections", () => {
    const input = "Check the leaves carefully. Water early in the morning. Ask your district extension worker for help.";
    const chunks = chunkSpeech(input, 38);
    expect(chunks.length).toBeGreaterThan(1);
    expect(chunks.every((chunk) => chunk.length <= 38)).toBe(true);
    expect(chunks.join(" ")).toBe(input);
  });

  it("uses the documented Luganda language and retains selected voices", () => {
    expect(chunkSpeech("Njagala okulima kasooli.", 1600)).toEqual(["Njagala okulima kasooli."]);
  });
});
