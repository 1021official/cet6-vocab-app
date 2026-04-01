import { auth } from "@/auth";
import { DashboardTabs } from "@/components/dashboard-tabs";
import { LogoutButton } from "@/components/logout-button";
import { MistakeBook } from "@/components/mistake-book";
import { MotivationalTitle } from "@/components/motivational-title";
import { UnitBrowser } from "@/components/unit-browser";
import {
  getDashboardOverview,
  getMistakeWords,
  getUnitCards,
  type DashboardView,
} from "@/lib/data";
import { getInitials } from "@/lib/utils";

type DashboardPageProps = {
  searchParams: Promise<{
    mode?: string;
  }>;
};

function normalizeView(mode?: string): DashboardView {
  if (mode === "review" || mode === "mistakes") {
    return mode;
  }

  return "learn";
}

export default async function DashboardPage({ searchParams }: DashboardPageProps) {
  const session = await auth();
  const resolvedSearchParams = await searchParams;
  const currentView = normalizeView(resolvedSearchParams.mode);
  const units = await getUnitCards(session!.user.id);
  const overview = getDashboardOverview(units);
  const mistakes =
    currentView === "mistakes" ? await getMistakeWords(session!.user.id) : [];
  const displayName =
    session?.user.name?.trim() || session?.user.email?.split("@")[0] || "Learner";

  return (
    <main className="min-h-screen px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <section className="overflow-hidden rounded-[2rem] border border-white/70 bg-white/85 p-6 shadow-[0_24px_80px_rgba(18,99,63,0.12)] backdrop-blur sm:p-8">
          <div className="flex flex-col gap-8 lg:flex-row lg:items-start lg:justify-between">
            <div className="max-w-3xl">
              <p className="text-sm font-semibold uppercase tracking-[0.24em] text-[var(--green-700)]">
                CET-6 Word Flow
              </p>
              <MotivationalTitle />
              <p className="mt-5 max-w-2xl text-base leading-8 text-slate-600">
                首页优先展示继续学习、推荐单元与可检索的完整列表，帮助你更快定位当前任务，避免在大量单元中反复查找。
              </p>
              <div className="mt-8">
                <DashboardTabs currentView={currentView} />
              </div>
            </div>

            <div className="flex flex-col items-start gap-4 rounded-[1.75rem] bg-[radial-gradient(circle_at_top_left,_rgba(34,197,94,0.2),_transparent_42%),linear-gradient(135deg,#f0fdf4,#dcfce7)] p-5 sm:min-w-80">
              <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-lg font-semibold text-[var(--green-700)]">
                  {getInitials(displayName)}
                </div>
                <div>
                  <p className="text-sm text-slate-500">欢迎回来</p>
                  <p className="text-xl font-semibold text-slate-900">{displayName}</p>
                </div>
              </div>
              <div className="grid w-full grid-cols-2 gap-3 text-sm">
                <div className="rounded-2xl bg-white/80 px-4 py-3">
                  <p className="font-semibold text-slate-900">{overview.totalUnits}</p>
                  <p className="mt-1 text-slate-500">总单元数</p>
                </div>
                <div className="rounded-2xl bg-white/80 px-4 py-3">
                  <p className="font-semibold text-slate-900">{overview.totalWords}</p>
                  <p className="mt-1 text-slate-500">总词数</p>
                </div>
                <div className="rounded-2xl bg-white/80 px-4 py-3">
                  <p className="font-semibold text-slate-900">{overview.inProgressUnits}</p>
                  <p className="mt-1 text-slate-500">进行中单元</p>
                </div>
                <div className="rounded-2xl bg-white/80 px-4 py-3">
                  <p className="font-semibold text-slate-900">{overview.completedUnits}</p>
                  <p className="mt-1 text-slate-500">已完成单元</p>
                </div>
              </div>
              <div className="w-full rounded-2xl bg-white/80 px-4 py-3 text-sm">
                <p className="font-semibold text-slate-900">{overview.mistakeWords}</p>
                <p className="mt-1 text-slate-500">错题本当前词数</p>
              </div>
              <LogoutButton />
            </div>
          </div>
        </section>

        <section className="mt-8">
          {currentView === "mistakes" ? (
            <MistakeBook words={mistakes} />
          ) : (
            <UnitBrowser
              view={currentView}
              currentUnit={
                currentView === "learn"
                  ? overview.continueLearningUnit
                  : overview.continueReviewUnit
              }
              recommendedUnits={
                currentView === "learn"
                  ? overview.recommendedLearningUnits
                  : overview.recommendedReviewUnits
              }
              units={units}
            />
          )}
        </section>
      </div>
    </main>
  );
}
