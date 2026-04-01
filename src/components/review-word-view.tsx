"use client";

import { startTransition, useState } from "react";
import { useRouter } from "next/navigation";

import { submitReviewStep } from "@/app/actions/progress";
import { WordAudioButton } from "@/components/word-audio-button";
import { WordExample } from "@/components/word-example";
import type { WordDetailData } from "@/lib/data";

type ReviewWordViewProps = {
  unitTitle: string;
  word: WordDetailData;
  currentStep: number;
  totalSteps: number;
};

export function ReviewWordView({
  unitTitle,
  word,
  currentStep,
  totalSteps,
}: ReviewWordViewProps) {
  const router = useRouter();
  const [revealed, setRevealed] = useState(false);
  const [isPending, setIsPending] = useState(false);

  const handleReview = (result: "MASTERED" | "NEEDS_REVIEW") => {
    setIsPending(true);

    startTransition(async () => {
      const response = await submitReviewStep({
        wordId: word.id,
        unitId: word.unitId,
        nextStep: currentStep === totalSteps ? null : currentStep + 1,
        result,
      });

      router.push(response.redirectTo);
      router.refresh();
      setIsPending(false);
      setRevealed(false);
    });
  };

  return (
    <div className="mx-auto w-full max-w-4xl rounded-[2rem] border border-[var(--green-100)] bg-white p-6 shadow-[0_24px_80px_rgba(18,99,63,0.08)] sm:p-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-[var(--green-600)]">
            {unitTitle}
          </p>
          <p className="mt-2 text-sm text-slate-500">
            第 {currentStep} / {totalSteps} 个单词
          </p>
        </div>
        <div className="rounded-full bg-[var(--green-50)] px-4 py-2 text-sm font-medium text-[var(--green-700)]">
          回顾模式
        </div>
      </div>

      <div className="mt-10 flex flex-wrap items-start justify-between gap-6">
        <h1 className="font-display text-5xl text-slate-900 sm:text-7xl">
          {word.word}
        </h1>
        <WordAudioButton text={word.word} title="播放单词发音" />
      </div>

      {revealed ? (
        <section className="mt-10 space-y-4">
          <h2 className="text-sm font-semibold uppercase tracking-[0.22em] text-slate-400">
            中文释义
          </h2>
          <div className="space-y-3">
            {word.meanings.map((meaning, index) => (
              <p
                key={`${word.id}-meaning-${index}`}
                className="rounded-2xl border border-[var(--green-100)] bg-[var(--green-50)] px-4 py-3 text-lg text-slate-700"
              >
                {meaning}
              </p>
            ))}
          </div>
        </section>
      ) : null}

      <section className="mt-10 space-y-4">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-sm font-semibold uppercase tracking-[0.22em] text-slate-400">
            例句
          </h2>
          <WordAudioButton text={word.exampleEn} title="播放例句朗读" rate={0.96} />
        </div>
        <WordExample
          word={word.word}
          sentence={word.exampleEn}
          className="text-xl leading-9 text-slate-700"
        />
        {revealed ? (
          <p className="text-base leading-8 text-slate-500">{word.exampleZh}</p>
        ) : null}
      </section>

      {!revealed ? (
        <div className="mt-12">
          <button
            type="button"
            onClick={() => setRevealed(true)}
            className="inline-flex h-14 items-center justify-center rounded-2xl bg-[var(--green-600)] px-8 text-base font-semibold text-white transition hover:bg-[var(--green-700)]"
          >
            显示中文释义与译文
          </button>
        </div>
      ) : (
        <div className="mt-12 flex flex-wrap gap-4">
          <button
            type="button"
            onClick={() => handleReview("MASTERED")}
            disabled={isPending}
            className="inline-flex h-14 items-center justify-center rounded-2xl bg-[var(--green-600)] px-8 text-base font-semibold text-white transition hover:bg-[var(--green-700)] disabled:cursor-not-allowed disabled:bg-[var(--green-300)]"
          >
            {isPending ? "正在提交..." : "我已掌握"}
          </button>
          <button
            type="button"
            onClick={() => handleReview("NEEDS_REVIEW")}
            disabled={isPending}
            className="inline-flex h-14 items-center justify-center rounded-2xl border border-[var(--green-300)] bg-white px-8 text-base font-semibold text-[var(--green-700)] transition hover:border-[var(--green-500)] hover:bg-[var(--green-50)] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isPending ? "正在提交..." : "仍需继续学习"}
          </button>
        </div>
      )}
    </div>
  );
}
