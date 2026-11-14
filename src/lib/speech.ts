export function prepareSpeechText(value: string) {
  return value
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/https?:\/\/\S+/g, "")
    .replace(/^\s{0,3}#{1,6}\s+/gm, "")
    .replace(/^\s*[-*+]\s+/gm, "")
    .replace(/^\s*\d+[.)]\s+/gm, "")
    .replace(/[*_`>|]/g, "")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function chunkSpeech(value: string, maximum = 1600) {
  const text = prepareSpeechText(value);
  if (!text) return [];
  const sentences = text.match(/[^.!?\n]+[.!?]+["'”’)]*\s*|[^.!?\n]+$/g) ?? [text];
  const words = sentences.flatMap((sentence) => {
    const clean = sentence.trim();
    if (clean.length <= maximum) return [clean];
    const parts: string[] = [];
    let part = "";
    for (const word of clean.split(/\s+/)) {
      if (part && part.length + word.length + 1 > maximum) {
        parts.push(part);
        part = word;
      } else part = part ? `${part} ${word}` : word;
    }
    if (part) parts.push(part);
    return parts;
  });
  const chunks: string[] = [];
  let current = "";
  for (const sentence of words) {
    if (current && current.length + sentence.length + 1 > maximum) {
      chunks.push(current);
      current = sentence;
    } else current = current ? `${current} ${sentence}` : sentence;
  }
  if (current) chunks.push(current);
  return chunks;
}
