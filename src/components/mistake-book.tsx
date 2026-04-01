"use client";

import { startTransition, useState } from "react";
import { useRouter } from "next/navigation";
import { BookOpenCheck } from "lucide-react";

import { resolveMistakeWord } from "@/app/actions/progress";
import type { MistakeWordCard } from "@/lib/data";

type MistakeBookProps = {
  words: MistakeWordCard[];
};

export function MistakeBook({ words }: MistakeBookProps) {
  const router = useRouter();
  const [selectedWord, setSelectedWord] = useState<MistakeWordCard | null>(null);
  const [isPending, setIsPending] = useState(false);

  if (words.length === 0) {
    return (
      <div className="rounded-[2rem] border border-dashed border-[var(--green-200)] bg-white/85 p-10 text-center shadow-[0_20px_60px_rgba(18,99,63,0.06)]">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--green-50)] text-[var(--green-700)]">
          <BookOpenCheck className="h-6 w-6" />
        </div>
        <h2 className="mt-5 text-2xl font-semibold text-slate-900">当前没有错题记录</h2>
        <p className="mt-3 text-base leading-8 text-slate-500">
          继续进行学习或回顾后，标记为“仍需继续学习”的单词会自动加入此处，便于集中复习。
        </p>
      </div>
    );
  }

  const handleResolve = (wordId: string) => {
    setIsPending(true);

    startTransition(async () => {
      await resolveMistakeWord(wordId);
      setSelectedWord(null);
      router.refresh();
      setIsPending(false);
    });
  };

  return (
    <>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {words.map((word) => (
          <button
            key={word.id}
            type="button"
            onClick={() => setSelectedWord(word)}
            className="rounded-[1.75rem] border border-[var(--green-100)] bg-white p-6 text-left shadow-[0_18px_48px_rgba(18,99,63,0.06)] transition hover:-translate-y-1 hover:border-[var(--green-300)]"
          >
            <p className="text-sm font-semibold uppercase tracking-[0.22em] text-[var(--green-600)]">
              {word.unitTitle}
            </p>
            <h3 className="mt-4 font-display text-4xl text-slate-900">{word.word}</h3>
            <p className="mt-4 text-sm leading-7 text-slate-500">
              点击查看中文释义，并在确认掌握后将其移出错题本。
            </p>
          </button>
        ))}
      </div>

      {selectedWord ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 px-4">
          <div className="w-full max-w-xl rounded-[2rem] bg-white p-8 shadow-[0_24px_80px_rgba(15,23,42,0.3)]">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.22em] text-[var(--green-600)]">
                  {selectedWord.unitTitle}
                </p>
                <h3 className="mt-3 font-display text-5xl text-slate-900">
                  {selectedWord.word}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedWord(null)}
                className="rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-500 transition hover:bg-slate-200"
              >
                关闭
              </button>
            </div>

            <div className="mt-8 space-y-3">
              {selectedWord.meanings.map((meaning, index) => (
                <p
                  key={`${selectedWord.id}-meaning-${index}`}
                  className="rounded-2xl border border-[var(--green-100)] bg-[var(--green-50)] px-4 py-3 text-lg text-slate-700"
                >
                  {meaning}
                </p>
              ))}
            </div>

            <div className="mt-8">
              <button
                type="button"
                onClick={() => handleResolve(selectedWord.id)}
                disabled={isPending}
                className="inline-flex h-14 items-center justify-center rounded-2xl bg-[var(--green-600)] px-8 text-base font-semibold text-white transition hover:bg-[var(--green-700)] disabled:cursor-not-allowed disabled:bg-[var(--green-300)]"
              >
                {isPending ? "正在处理..." : "我已学会"}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
