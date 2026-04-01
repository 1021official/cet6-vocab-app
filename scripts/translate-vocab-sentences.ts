import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

import { translate as bingTranslate } from "bing-translate-api";
import { parse } from "csv-parse/sync";

type CsvRow = {
  排名: string;
  词汇: string;
  释义?: string;
  来源句子?: string;
};

type OutputEntry = {
  rank: number;
  word: string;
  meanings: string[];
  exampleEn: string;
  exampleZh: string;
};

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
    return [];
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

  return groupedMeanings.length ? groupedMeanings : splitFallbackMeanings(normalized);
}

async function translateWithMyMemory(text: string) {
  const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=en|zh-CN`;
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`MyMemory request failed with status ${response.status}`);
  }

  const data = (await response.json()) as {
    responseData?: { translatedText?: string };
  };

  const translated = data.responseData?.translatedText?.trim();

  if (!translated) {
    throw new Error("MyMemory returned an empty translation");
  }

  return translated;
}

async function translateSentence(text: string) {
  try {
    const result = await bingTranslate(text, "en", "zh-Hans");
    const translated = result.translation?.trim();

    if (translated) {
      return translated;
    }
  } catch {
    // Fall through to secondary provider.
  }

  return translateWithMyMemory(text);
}

async function translateWithRetry(text: string, retries = 3) {
  let attempt = 0;

  while (attempt < retries) {
    try {
      return await translateSentence(text);
    } catch (error) {
      attempt += 1;

      if (attempt >= retries) {
        throw error;
      }

      await new Promise((resolve) => setTimeout(resolve, 1200 * attempt));
    }
  }

  throw new Error("Translation failed unexpectedly");
}

async function loadCache(cachePath: string) {
  try {
    const content = await readFile(cachePath, "utf8");
    return JSON.parse(content) as Record<string, string>;
  } catch {
    return {};
  }
}

async function saveCache(cachePath: string, cache: Record<string, string>) {
  await mkdir(path.dirname(cachePath), { recursive: true });
  await writeFile(cachePath, JSON.stringify(cache, null, 2), "utf8");
}

async function main() {
  const inputPath =
    process.argv[2] ??
    path.join(process.cwd(), "data", "cet6-frequency-with-sentences.csv");
  const outputPath =
    process.argv[3] ??
    path.join(process.cwd(), "data", "cet6-frequency-with-sentences-translated.json");
  const cachePath = path.join(
    process.cwd(),
    "data",
    "cet6-sentence-translation-cache.json",
  );

  const csvContent = await readFile(path.resolve(inputPath), "utf8");
  const rows = parse(csvContent, {
    bom: true,
    columns: true,
    skip_empty_lines: true,
    trim: true,
  }) as CsvRow[];

  const cache = await loadCache(cachePath);
  const sentences = Array.from(
    new Set(
      rows
        .map((row) => row.来源句子?.trim() ?? "")
        .filter((sentence) => sentence.length > 0),
    ),
  );
  const pending = sentences.filter((sentence) => !cache[sentence]);
  const concurrency = 6;
  let completed = 0;

  async function worker() {
    while (pending.length > 0) {
      const sentence = pending.shift();

      if (!sentence) {
        return;
      }

      const translated = await translateWithRetry(sentence);
      cache[sentence] = translated;
      completed += 1;

      if (completed % 25 === 0 || pending.length === 0) {
        await saveCache(cachePath, cache);
        console.log(
          `Translated ${completed} / ${sentences.length} sentences (${pending.length} remaining)`,
        );
      }
    }
  }

  await Promise.all(
    Array.from({ length: Math.min(concurrency, pending.length || 1) }, () => worker()),
  );

  await saveCache(cachePath, cache);

  const outputEntries: OutputEntry[] = rows.map((row) => {
    const sentence = row.来源句子?.trim() ?? "";

    return {
      rank: Number(row.排名),
      word: row.词汇.trim(),
      meanings: splitMeanings(row.释义),
      exampleEn: sentence,
      exampleZh: sentence ? cache[sentence] ?? "（待补充）该例句中文翻译暂未导入。" : "",
    };
  });

  await writeFile(outputPath, JSON.stringify(outputEntries, null, 2), "utf8");

  console.log(`Saved translated vocabulary to ${outputPath}`);
}

main().catch((error) => {
  console.error("Failed to translate example sentences.", error);
  process.exit(1);
});
