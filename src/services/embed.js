// Cell 2 (src/services/embed.js)
import { pipeline } from "@xenova/transformers";

let extractor; // loaded once, reused

export async function embed(text) {
  if (!extractor) {
    extractor = await pipeline("feature-extraction", "Xenova/all-MiniLM-L6-v2");
  }
  const out = await extractor(text, { pooling: "mean", normalize: true });
  return Array.from(out.data);
}