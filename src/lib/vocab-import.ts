import { promises as fs } from "node:fs";
import path from "node:path";

import { parse } from "csv-parse/sync";
import { z } from "zod";

import { prisma } from "@/lib/prisma";
import { enrichVocabEntry, type RawVocabEntry } from "@/lib/vocab-enrichment";
import { formatUnitLabel } from "@/lib/utils";

const rawVocabSchema = z.array(
  z.object({
    rank: z.coerce.number().int().positive(),
    word: z.string().min(1),
    meanings: z.array(z.string().min(1)).optional(),
    exampleEn: z.string().min(1).optional(),
    exampleZh: z.string().min(1).optional(),
  }),
);

const rawCsvRowSchema = z.object({
  排名: z.coerce.number().int().positive(),
  词汇: z.string().min(1),
  释义: z.string().optional(),
  来源句子: z.string().optional(),
});

const posMarkerPattern =
  /(?:modal v|linking v|aux|vt|vi|v|n|adj|adv|prep|pron|conj|interj|num|art|det|abbr|int|pref|suf)\./gi;

function splitFallbackMeanings(meaningText: string) {
  const normalized = meaningText.replaceAll("；", ";").replaceAll("\r", "").trim();
  const parts = normalized
    .split(/\s*;\s*/)
    .map((item) => item.trim())
    .filter(Boolean);

  return parts.length ? parts : [normalized];
}

function splitMeanings(meaningText?: string) {
  if (!meaningText) {
    return undefined;
  }

  const normalized = meaningText
    .replaceAll("\uFEFF", "")
    .replaceAll("\r", "")
    .replace(/\s+/g, " ")
    .trim();

  const groupedMeanings = normalized
    .replace(posMarkerPattern, (match, offset) =>
      offset === 0 ? match : `|||${match}`,
    )
    .split("|||")
    .map((item) => item.trim())
    .filter(Boolean);

  if (groupedMeanings.length === 0) {
    return splitFallbackMeanings(normalized);
  }

  return groupedMeanings;
}

async function loadJsonEntries(filePath: string) {
  const content = await fs.readFile(filePath, "utf8");
  return rawVocabSchema.parse(JSON.parse(content)) as RawVocabEntry[];
}

async function loadCsvEntries(filePath: string) {
  const content = await fs.readFile(filePath, "utf8");
  const records = parse(content, {
    bom: true,
    columns: true,
    skip_empty_lines: true,
    trim: true,
  }) as Record<string, string>[];

  return records.map<RawVocabEntry>((record) => {
    const parsedRow = rawCsvRowSchema.parse(record);

    return {
      rank: parsedRow.排名,
      word: parsedRow.词汇.trim(),
      meanings: splitMeanings(parsedRow.释义),
      exampleEn: parsedRow.来源句子?.trim() || undefined,
    };
  });
}

export async function loadVocabEntries(filePath: string) {
  const resolvedPath = path.resolve(filePath);
  const extension = path.extname(resolvedPath).toLowerCase();

  const rawEntries =
    extension === ".csv"
      ? await loadCsvEntries(resolvedPath)
      : await loadJsonEntries(resolvedPath);

  return rawEntries
    .sort((first, second) => first.rank - second.rank)
    .map((entry) => enrichVocabEntry(entry));
}

export async function importVocabularyFromFile(filePath: string) {
  const entries = await loadVocabEntries(filePath);

  await prisma.$transaction(
    async (tx) => {
      await tx.userWordStatus.deleteMany();
      await tx.wordMeaning.deleteMany();
      await tx.word.deleteMany();
      await tx.unit.deleteMany();

      for (let index = 0; index < entries.length; index += 20) {
        const chunk = entries.slice(index, index + 20);
        const unitOrder = index / 20 + 1;
        const unit = await tx.unit.create({
          data: {
            order: unitOrder,
            title: formatUnitLabel(unitOrder),
          },
        });

        for (const [chunkIndex, entry] of chunk.entries()) {
          const word = await tx.word.create({
            data: {
              rank: entry.rank,
              word: entry.word,
              orderInUnit: chunkIndex + 1,
              exampleEn: entry.exampleEn,
              exampleZh: entry.exampleZh,
              unitId: unit.id,
            },
          });

          await tx.wordMeaning.createMany({
            data: entry.meanings.map((meaning, meaningIndex) => ({
              wordId: word.id,
              order: meaningIndex + 1,
              text: meaning,
            })),
          });
        }
      }
    },
    {
      maxWait: 60_000,
      timeout: 120_000,
    },
  );

  return {
    totalWords: entries.length,
    totalUnits: Math.ceil(entries.length / 20),
  };
}
