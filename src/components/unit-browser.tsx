"use client";

import Link from "next/link";
import { useDeferredValue, useMemo, useState } from "react";
import { ChevronRight, Filter, Search } from "lucide-react";

import type { DashboardView, UnitCardData } from "@/lib/data";
import { cn } from "@/lib/utils";

type UnitBrowserProps = {
  view: Exclude<DashboardView, "mistakes">;
  currentUnit: UnitCardData | null;
  recommendedUnits: UnitCardData[];
  units: UnitCardData[];
};

type UnitStatusFilter = "all" | "not-started" | "in-progress" | "completed";

function getUnitHref(view: Exclude<DashboardView, "mistakes">, unit: UnitCardData) {
  const step = view === "learn" ? unit.nextLearnStep : unit.nextReviewStep;
  const basePath = view === "learn" ? "/study" : "/review";

  return `${basePath}/${unit.id}?step=${step}`;
}

function getStatusLabel(status: UnitCardData["status"]) {
  if (status === "completed") {
    return "已完成";
  }

  if (status === "in-progress") {
    return "进行中";
  }

  return "未开始";
}

function UnitCard({
  unit,
  view,
  featured = false,
}: {
  unit: UnitCardData;
  view: Exclude<DashboardView, "mistakes">;
  featured?: boolean;
}) {
  const href = getUnitHref(view, unit);
  const actionLabel =
    view === "learn"
      ? unit.status === "in-progress"
        ? "继续学习"
        : "开始学习"
      : unit.status === "completed"
        ? "再次回顾"
        : "进入回顾";

  return (
    <Link
      href={href}
      className={cn(
        "rounded-[1.75rem] border border-[var(--green-100)] bg-white p-6 shadow-[0_18px_48px_rgba(18,99,63,0.06)] transition hover:-translate-y-1 hover:border-[var(--green-300)]",
        featured && "border-[var(--green-300)] shadow-[0_24px_80px_rgba(18,99,63,0.1)]",
      )}
    >
      <div className="flex items-center justify-between gap-4">
        <p className="text-sm font-semibold uppercase tracking-[0.22em] text-[var(--green-600)]">
          {unit.title}
        </p>
        <span
          className={cn(
            "rounded-full px-3 py-1 text-xs font-semibold",
            unit.status === "completed"
              ? "bg-[var(--green-50)] text-[var(--green-700)]"
              : unit.status === "in-progress"
                ? "bg-amber-50 text-amber-700"
                : "bg-slate-100 text-slate-500",
          )}
        >
          {getStatusLabel(unit.status)}
        </span>
      </div>

      <h3 className="mt-6 text-3xl font-semibold text-slate-900">{actionLabel}</h3>
      <p className="mt-3 text-base leading-8 text-slate-500">
        共 {unit.wordCount} 个词，已学习 {unit.learnedCount} 个，已掌握 {unit.masteredCount} 个。
      </p>

      <div className="mt-8 grid grid-cols-3 gap-3 text-sm">
        <div className="rounded-2xl bg-[var(--green-50)] px-4 py-3">
          <p className="font-semibold text-slate-900">{unit.learnedCount}</p>
          <p className="mt-1 text-slate-500">已学习</p>
        </div>
        <div className="rounded-2xl bg-[var(--green-50)] px-4 py-3">
          <p className="font-semibold text-slate-900">{unit.masteredCount}</p>
          <p className="mt-1 text-slate-500">已掌握</p>
        </div>
        <div className="rounded-2xl bg-[var(--green-50)] px-4 py-3">
          <p className="font-semibold text-slate-900">{unit.mistakeCount}</p>
          <p className="mt-1 text-slate-500">错题数</p>
        </div>
      </div>

      <div className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-[var(--green-700)]">
        <span>{actionLabel}</span>
        <ChevronRight className="h-4 w-4" />
      </div>
    </Link>
  );
}

export function UnitBrowser({
  view,
  currentUnit,
  recommendedUnits,
  units,
}: UnitBrowserProps) {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<UnitStatusFilter>("all");
  const deferredQuery = useDeferredValue(query);

  const inProgressUnits = units.filter((unit) => unit.status === "in-progress");
  const completedUnits = units.filter((unit) => unit.status === "completed");

  const filteredUnits = useMemo(() => {
    const normalizedQuery = deferredQuery.trim().toLowerCase();

    return units.filter((unit) => {
      const matchesQuery =
        normalizedQuery.length === 0 ||
        unit.title.toLowerCase().includes(normalizedQuery) ||
        String(unit.order).includes(normalizedQuery);
      const matchesStatus =
        statusFilter === "all" ? true : unit.status === statusFilter;

      return matchesQuery && matchesStatus;
    });
  }, [deferredQuery, statusFilter, units]);

  const currentTitle = view === "learn" ? "继续学习" : "继续回顾";
  const recommendationTitle = view === "learn" ? "推荐学习单元" : "推荐回顾单元";

  return (
    <div className="space-y-8">
      {currentUnit ? (
        <section className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
          <div className="rounded-[2rem] border border-[var(--green-200)] bg-[radial-gradient(circle_at_top_left,_rgba(34,197,94,0.16),_transparent_38%),linear-gradient(135deg,#ffffff,#f0fdf4)] p-6 shadow-[0_24px_80px_rgba(18,99,63,0.08)] sm:p-8">
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-[var(--green-600)]">
              {currentTitle}
            </p>
            <h2 className="mt-4 text-4xl font-semibold text-slate-900">
              {currentUnit.title}
            </h2>
            <p className="mt-4 max-w-2xl text-base leading-8 text-slate-600">
              {view === "learn"
                ? `本单元已学习 ${currentUnit.learnedCount} / ${currentUnit.wordCount} 个词，建议从第 ${currentUnit.nextLearnStep} 个词继续。`
                : `本单元已掌握 ${currentUnit.masteredCount} / ${currentUnit.wordCount} 个词，建议从第 ${currentUnit.nextReviewStep} 个词继续回顾。`}
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href={getUnitHref(view, currentUnit)}
                className="inline-flex h-14 items-center justify-center rounded-2xl bg-[var(--green-600)] px-8 text-base font-semibold text-white transition hover:bg-[var(--green-700)]"
              >
                {currentTitle}
              </Link>
              <button
                type="button"
                onClick={() => {
                  const target = document.getElementById("all-units");
                  target?.scrollIntoView({ behavior: "smooth", block: "start" });
                }}
                className="inline-flex h-14 items-center justify-center rounded-2xl border border-[var(--green-300)] bg-white px-8 text-base font-semibold text-[var(--green-700)] transition hover:border-[var(--green-500)] hover:bg-[var(--green-50)]"
              >
                查看全部单元
              </button>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-1">
            <div className="rounded-[1.75rem] border border-[var(--green-100)] bg-white p-6 shadow-[0_18px_48px_rgba(18,99,63,0.06)]">
              <p className="text-sm font-semibold uppercase tracking-[0.22em] text-[var(--green-600)]">
                当前进行中
              </p>
              <p className="mt-4 text-4xl font-semibold text-slate-900">
                {inProgressUnits.length}
              </p>
              <p className="mt-2 text-sm leading-7 text-slate-500">
                已开始但尚未完成的单元会优先显示，方便你保持连续学习。
              </p>
            </div>
            <div className="rounded-[1.75rem] border border-[var(--green-100)] bg-white p-6 shadow-[0_18px_48px_rgba(18,99,63,0.06)]">
              <p className="text-sm font-semibold uppercase tracking-[0.22em] text-[var(--green-600)]">
                已完成
              </p>
              <p className="mt-4 text-4xl font-semibold text-slate-900">
                {completedUnits.length}
              </p>
              <p className="mt-2 text-sm leading-7 text-slate-500">
                已完成单元默认折叠收纳，仅在需要复查时再展开查看。
              </p>
            </div>
          </div>
        </section>
      ) : null}

      {inProgressUnits.length > 0 ? (
        <section>
          <div className="mb-4 flex items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-semibold text-slate-900">当前进行中的单元</h2>
              <p className="mt-1 text-sm text-slate-500">
                这些单元已经开始学习，建议优先继续完成。
              </p>
            </div>
          </div>
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {inProgressUnits.map((unit) => (
              <UnitCard key={unit.id} unit={unit} view={view} />
            ))}
          </div>
        </section>
      ) : null}

      {recommendedUnits.length > 0 ? (
        <section>
          <div className="mb-4">
            <h2 className="text-2xl font-semibold text-slate-900">{recommendationTitle}</h2>
            <p className="mt-1 text-sm text-slate-500">
              这里列出最适合作为下一步的单元，帮助你快速进入学习状态。
            </p>
          </div>
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {recommendedUnits.map((unit) => (
              <UnitCard key={unit.id} unit={unit} view={view} />
            ))}
          </div>
        </section>
      ) : null}

      <section
        id="all-units"
        className="rounded-[2rem] border border-[var(--green-100)] bg-white p-6 shadow-[0_18px_48px_rgba(18,99,63,0.06)]"
      >
        <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
          <div>
            <h2 className="text-2xl font-semibold text-slate-900">全部单元</h2>
            <p className="mt-1 text-sm text-slate-500">
              通过搜索和状态筛选快速定位目标单元，无需逐页查找。
            </p>
          </div>

          <div className="grid gap-3 md:grid-cols-[minmax(0,280px)_minmax(0,220px)]">
            <label className="relative">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="搜索单元号，例如 32"
                className="h-12 w-full rounded-2xl border border-[var(--green-200)] bg-[var(--green-50)] pl-11 pr-4 text-sm outline-none transition focus:border-[var(--green-500)]"
              />
            </label>

            <label className="relative">
              <Filter className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <select
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value as UnitStatusFilter)}
                className="h-12 w-full appearance-none rounded-2xl border border-[var(--green-200)] bg-[var(--green-50)] pl-11 pr-4 text-sm outline-none transition focus:border-[var(--green-500)]"
              >
                <option value="all">全部状态</option>
                <option value="not-started">未开始</option>
                <option value="in-progress">进行中</option>
                <option value="completed">已完成</option>
              </select>
            </label>
          </div>
        </div>

        <div className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filteredUnits
            .filter((unit) => unit.status !== "completed")
            .map((unit) => (
              <UnitCard key={unit.id} unit={unit} view={view} />
            ))}
        </div>

        <details className="mt-8 rounded-[1.5rem] border border-[var(--green-100)] bg-[var(--green-50)] p-5">
          <summary className="cursor-pointer list-none text-base font-semibold text-[var(--green-800)]">
            已完成单元（{filteredUnits.filter((unit) => unit.status === "completed").length}）
          </summary>
          <p className="mt-2 text-sm leading-7 text-slate-500">
            已完成内容默认折叠显示，便于在需要时集中查看，不干扰当前学习任务。
          </p>
          <div className="mt-5 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {filteredUnits
              .filter((unit) => unit.status === "completed")
              .map((unit) => (
                <UnitCard key={unit.id} unit={unit} view={view} />
              ))}
          </div>
        </details>
      </section>
    </div>
  );
}
