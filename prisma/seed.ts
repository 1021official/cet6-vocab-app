import path from "node:path";

import { importVocabularyFromFile } from "@/lib/vocab-import";

async function main() {
  const vocabPath = path.join(
    process.cwd(),
    "data",
    "cet6-frequency-with-sentences-translated.json",
  );
  const summary = await importVocabularyFromFile(vocabPath);

  console.log(
    `Seeded ${summary.totalWords} words across ${summary.totalUnits} units from ${vocabPath}.`,
  );
}

main()
  .catch((error) => {
    console.error("Failed to seed demo vocabulary.", error);
    process.exit(1);
  })
  .finally(async () => {
    const { prisma } = await import("@/lib/prisma");
    await prisma.$disconnect();
  });
