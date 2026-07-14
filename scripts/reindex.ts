/** Rebuild the Meilisearch indexes (search + tutor chunks) from Postgres:
 *  npm run search:index */
import "dotenv/config";
import { reindexAll } from "../src/lib/search";
import { syncKnowledgeChunks } from "../src/lib/rag/indexing";

async function main() {
  const searchDocs = await reindexAll();
  console.log(`Indexed ${searchDocs} search documents.`);
  const chunks = await syncKnowledgeChunks();
  console.log(`Indexed ${chunks} knowledge chunks for the AI tutor.`);
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err.message ?? err);
    process.exit(1);
  });
