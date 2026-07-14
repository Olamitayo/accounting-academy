/** Verify tutor chunks after a publish: npx tsx scripts/check-chunks.ts */
import "dotenv/config";
import { prisma } from "../src/lib/db";
import { retrieveChunks } from "../src/lib/rag/tutor";

async function main() {
  const count = await prisma.knowledgeChunk.count();
  console.log("knowledge chunks in DB:", count);
  const hits = await retrieveChunks("What is the journal in accounting?");
  console.log("tutor retrieval top hit:", hits[0]?.lessonTitle, "—", hits[0]?.heading);
}

main().then(() => process.exit(0)).catch((e) => { console.error(e); process.exit(1); });
