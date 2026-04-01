import path from "node:path";

import { importVocabularyFromFile } from "@/lib/vocab-import";
import { prisma } from "@/lib/prisma";

async function main() {
  const providedPath = process.argv[2];
  const fallbackPath = path.join(
    process.cwd(),
    "data",
    "cet6-frequency-with-sentences-translated.json",
  );
  const filePath = providedPath ? path.resolve(providedPath) : fallbackPath;

  const summary = await importVocabularyFromFile(filePath);

  console.log(
    `Imported ${summary.totalWords} words across ${summary.totalUnits} units from ${filePath}.`,
  );
}

main()
  .catch((error) => {
    console.error("Vocabulary import failed.", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
