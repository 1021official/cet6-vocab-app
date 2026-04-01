import Link from "next/link";
import { notFound } from "next/navigation";

import { ReviewWordView } from "@/components/review-word-view";
import { getUnitSession } from "@/lib/data";
import { clampStep } from "@/lib/utils";

type ReviewPageProps = {
  params: Promise<{
    unitId: string;
  }>;
  searchParams: Promise<{
    step?: string;
  }>;
};

export default async function ReviewPage({
  params,
  searchParams,
}: ReviewPageProps) {
  const { unitId } = await params;
  const resolvedSearchParams = await searchParams;
  const unit = await getUnitSession(unitId);

  if (!unit) {
    notFound();
  }

  const currentStep = clampStep(Number(resolvedSearchParams.step ?? "1"), unit.wordCount);
  const word = unit.words[currentStep - 1];

  return (
    <main className="min-h-screen px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <Link
          href="/?mode=review"
          className="mb-6 inline-flex items-center rounded-full border border-[var(--green-200)] bg-white/85 px-4 py-2 text-sm font-semibold text-[var(--green-700)] shadow-sm backdrop-blur transition hover:border-[var(--green-400)]"
        >
          返回回顾首页
        </Link>
        <ReviewWordView
          unitTitle={unit.title}
          word={word}
          currentStep={currentStep}
          totalSteps={unit.wordCount}
        />
      </div>
    </main>
  );
}
