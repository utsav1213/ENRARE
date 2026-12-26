import { appendFile, mkdir } from "node:fs/promises";
import path from "node:path";

/** Local stand-in for a Supabase table. `.data/` is git-ignored. */
export async function saveSubscriber(email: string) {
  const dir = path.join(process.cwd(), ".data");
  await mkdir(dir, { recursive: true });
  await appendFile(path.join(dir, "newsletter.jsonl"), JSON.stringify({ email, at: new Date().toISOString() }) + "\n");
}
