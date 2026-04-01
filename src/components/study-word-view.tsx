"use client";

import { startTransition, useState } from "react";
import { useRouter } from "next/navigation";

import { submitStudyStep } from "@/app/actions/progress";
import { WordAudioButton } from "@/components/word-audio-button";
import { WordExample } from "@/components/word-example";
import type { WordDetailData } from "@/lib/data";

type StudyWordViewProps = {
  unitTitle: string;
  word: WordDetailData;
  currentStep: number;
  totalSteps: number;
};

export function StudyWordView({
  unitTitle,
  word,
  currentStep,
  totalSteps,
}: StudyWordViewProps) {
  const router = useRouter();
  const [isPending, setIsPending] = useState(false);
  const isLastStep = currentStep === totalSteps;

  const handleNext = () => {
    setIsPending(true);

    startTransition(async () => {
      const result = await submitStudyStep({
        wordId: word.id,
        unitId: word.unitId,
        nextStep: isLastStep ? null : currentStep + 1,
      });

      router.push(result.redirectTo);
      router.refresh();
      setIsPending(false);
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
          学习模式
        </div>
      </div>

      <div className="mt-10 flex flex-wrap items-start justify-between gap-6">
        <div>
          <h1 className="font-display text-5xl text-slate-900 sm:text-7xl">
            {word.word}
          </h1>
        </div>
        <WordAudioButton text={word.word} title="播放单词发音" />
      </div>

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
        <p className="text-base leading-8 text-slate-500">{word.exampleZh}</p>
      </section>

      <div className="mt-12">
        <button
          type="button"
          onClick={handleNext}
          disabled={isPending}
          className="inline-flex h-14 items-center justify-center rounded-2xl bg-[var(--green-600)] px-8 text-base font-semibold text-white transition hover:bg-[var(--green-700)] disabled:cursor-not-allowed disabled:bg-[var(--green-300)]"
        >
          {isPending ? "正在跳转..." : isLastStep ? "完成学习" : "下一个单词"}
        </button>
      </div>
    </div>
  );
}
