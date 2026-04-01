import { MasteryLevel } from "@prisma/client";

import { prisma } from "@/lib/prisma";

export type DashboardView = "learn" | "review" | "mistakes";

export type UnitCardData = {
  id: string;
  title: string;
  order: number;
  wordCount: number;
  learnedCount: number;
  masteredCount: number;
  mistakeCount: number;
  status: "not-started" | "in-progress" | "completed";
  nextLearnStep: number;
  nextReviewStep: number;
  lastStudiedAt: string | null;
};

export type WordDetailData = {
  id: string;
  word: string;
  meanings: string[];
  exampleEn: string;
  exampleZh: string;
  unitId: string;
  indexInUnit: number;
};

export type UnitSessionData = {
  id: string;
  title: string;
  wordCount: number;
  words: WordDetailData[];
};

export type MistakeWordCard = {
  id: string;
  word: string;
  meanings: string[];
  unitTitle: string;
};

export type DashboardOverview = {
  totalUnits: number;
  totalWords: number;
  completedUnits: number;
  inProgressUnits: number;
  mistakeWords: number;
  continueLearningUnit: UnitCardData | null;
  recommendedLearningUnits: UnitCardData[];
  continueReviewUnit: UnitCardData | null;
  recommendedReviewUnits: UnitCardData[];
};

function getUnitStatus(learnedCount: number, wordCount: number) {
  if (learnedCount === 0) {
    return "not-started" as const;
  }

  if (learnedCount >= wordCount) {
    return "completed" as const;
  }

  return "in-progress" as const;
}

export async function getUnitCards(userId: string) {
  const units = await prisma.unit.findMany({
    orderBy: {
      order: "asc",
    },
    include: {
      words: {
        orderBy: {
          orderInUnit: "asc",
        },
        include: {
          userStatuses: {
            where: {
              userId,
            },
            select: {
              studied: true,
              mastery: true,
              inMistakeBook: true,
              lastStudiedAt: true,
            },
          },
        },
      },
    },
  });

  return units.map<UnitCardData>((unit) => {
    const statuses = unit.words.flatMap((word) => word.userStatuses);
    const learnedCount = statuses.filter((status) => status.studied).length;
    const masteredCount = statuses.filter(
      (status) => status.mastery === MasteryLevel.MASTERED,
    ).length;
    const mistakeCount = statuses.filter((status) => status.inMistakeBook).length;
    const lastStudiedAt =
      statuses
        .map((status) => status.lastStudiedAt)
        .filter((value): value is Date => Boolean(value))
        .sort((first, second) => second.getTime() - first.getTime())[0] ?? null;

    return {
      id: unit.id,
      title: unit.title,
      order: unit.order,
      wordCount: unit.words.length,
      learnedCount,
      masteredCount,
      mistakeCount,
      status: getUnitStatus(learnedCount, unit.words.length),
      nextLearnStep: Math.min(learnedCount + 1, unit.words.length),
      nextReviewStep: Math.min(masteredCount + 1, unit.words.length),
      lastStudiedAt: lastStudiedAt?.toISOString() ?? null,
    };
  });
}

export function getDashboardOverview(units: UnitCardData[]): DashboardOverview {
  const totalUnits = units.length;
  const totalWords = units.reduce((sum, unit) => sum + unit.wordCount, 0);
  const completedUnits = units.filter((unit) => unit.status === "completed").length;
  const inProgressUnits = units.filter((unit) => unit.status === "in-progress").length;
  const mistakeWords = units.reduce((sum, unit) => sum + unit.mistakeCount, 0);

  const learningCandidates = units.filter((unit) => unit.status !== "completed");
  const continueLearningUnit =
    units
      .filter((unit) => unit.status === "in-progress")
      .sort((first, second) => {
        const firstTime = first.lastStudiedAt ? new Date(first.lastStudiedAt).getTime() : 0;
        const secondTime = second.lastStudiedAt
          ? new Date(second.lastStudiedAt).getTime()
          : 0;

        return secondTime - firstTime;
      })[0] ??
    units.find((unit) => unit.status === "not-started") ??
    null;

  const continueReviewUnit =
    units.find((unit) => unit.learnedCount > 0 && unit.masteredCount < unit.wordCount) ??
    units.find((unit) => unit.mistakeCount > 0) ??
    null;

  const recommendedLearningUnits = learningCandidates
    .filter((unit) => unit.id !== continueLearningUnit?.id)
    .slice(0, 5);

  const recommendedReviewUnits = units
    .filter(
      (unit) =>
        unit.id !== continueReviewUnit?.id &&
        (unit.learnedCount > 0 || unit.mistakeCount > 0 || unit.status === "completed"),
    )
    .slice(0, 5);

  return {
    totalUnits,
    totalWords,
    completedUnits,
    inProgressUnits,
    mistakeWords,
    continueLearningUnit,
    recommendedLearningUnits,
    continueReviewUnit,
    recommendedReviewUnits,
  };
}

export async function getUnitSession(unitId: string) {
  const unit = await prisma.unit.findUnique({
    where: {
      id: unitId,
    },
    include: {
      words: {
        orderBy: {
          orderInUnit: "asc",
        },
        include: {
          meanings: {
            orderBy: {
              order: "asc",
            },
          },
        },
      },
    },
  });

  if (!unit) {
    return null;
  }

  return {
    id: unit.id,
    title: unit.title,
    wordCount: unit.words.length,
    words: unit.words.map<WordDetailData>((word) => ({
      id: word.id,
      word: word.word,
      meanings: word.meanings.map((meaning) => meaning.text),
      exampleEn: word.exampleEn,
      exampleZh: word.exampleZh,
      unitId: unit.id,
      indexInUnit: word.orderInUnit,
    })),
  } satisfies UnitSessionData;
}

export async function getMistakeWords(userId: string) {
  const mistakeStatuses = await prisma.userWordStatus.findMany({
    where: {
      userId,
      inMistakeBook: true,
    },
    orderBy: {
      updatedAt: "desc",
    },
    include: {
      word: {
        include: {
          meanings: {
            orderBy: {
              order: "asc",
            },
          },
          unit: true,
        },
      },
    },
  });

  return mistakeStatuses.map<MistakeWordCard>((status) => ({
    id: status.wordId,
    word: status.word.word,
    meanings: status.word.meanings.map((meaning) => meaning.text),
    unitTitle: status.word.unit.title,
  }));
}
