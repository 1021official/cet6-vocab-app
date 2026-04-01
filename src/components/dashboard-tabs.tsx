import Link from "next/link";

import { cn } from "@/lib/utils";

type DashboardTabsProps = {
  currentView: "learn" | "review" | "mistakes";
};

const tabs = [
  { id: "learn", label: "学习", href: "/" },
  { id: "review", label: "回顾", href: "/?mode=review" },
  { id: "mistakes", label: "错题本", href: "/?mode=mistakes" },
] as const;

export function DashboardTabs({ currentView }: DashboardTabsProps) {
  return (
    <div className="inline-flex rounded-full border border-[var(--green-200)] bg-[var(--green-50)] p-1">
      {tabs.map((tab) => (
        <Link
          key={tab.id}
          href={tab.href}
          className={cn(
            "rounded-full px-5 py-2 text-sm font-semibold transition",
            currentView === tab.id
              ? "bg-white text-[var(--green-800)] shadow-sm"
              : "text-slate-500 hover:text-[var(--green-700)]",
          )}
        >
          {tab.label}
        </Link>
      ))}
    </div>
  );
}
