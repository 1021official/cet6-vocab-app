export type RawVocabEntry = {
  rank: number;
  word: string;
  meanings?: string[];
  exampleEn?: string;
  exampleZh?: string;
};

export type EnrichedVocabEntry = {
  rank: number;
  word: string;
  meanings: string[];
  exampleEn: string;
  exampleZh: string;
};

function normalizeMeanings(word: string, meanings?: string[]) {
  const validMeanings = meanings?.map((item) => item.trim()).filter(Boolean);

  if (validMeanings?.length) {
    return validMeanings;
  }

  return [
    `（自动补全）${word} 的常见六级释义`,
    `（自动补全）${word} 在阅读语境中的延伸含义`,
  ];
}

function normalizeExampleEn(word: string, exampleEn?: string) {
  if (exampleEn?.trim()) {
    return exampleEn.trim();
  }

  return `Students often meet ${word} in CET-6 passages, so reviewing ${word} in context helps memory.`;
}

function normalizeExampleZh(word: string, exampleZh?: string) {
  if (exampleZh?.trim()) {
    return exampleZh.trim();
  }

  if (word.trim()) {
    return "（待补充）该例句中文翻译暂未导入。";
  }

  return `学生经常会在六级阅读中遇到 ${word}，所以结合语境复习这个词更容易记住。`;
}

export function enrichVocabEntry(entry: RawVocabEntry): EnrichedVocabEntry {
  const word = entry.word.trim();

  return {
    rank: entry.rank,
    word,
    meanings: normalizeMeanings(word, entry.meanings),
    exampleEn: normalizeExampleEn(word, entry.exampleEn),
    exampleZh: normalizeExampleZh(word, entry.exampleZh),
  };
}
