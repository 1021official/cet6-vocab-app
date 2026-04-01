"use server";

import { MasteryLevel } from "@prisma/client";
import { revalidatePath } from "next/cache";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { reviewStepSchema, studyStepSchema } from "@/lib/validations";

type StudyStepInput = {
  wordId: string;
  unitId: string;
  nextStep: number | null;
};

type ReviewStepInput = StudyStepInput & {
  result: "MASTERED" | "NEEDS_REVIEW";
};

async function requireUserId() {
  const session = await auth();

  if (!session?.user?.id) {
    throw new Error("Unauthorized");
  }

  return session.user.id;
}

export async function submitStudyStep(input: StudyStepInput) {
  const userId = await requireUserId();
  const parsedInput = studyStepSchema.parse(input);

  const existingStatus = await prisma.userWordStatus.findUnique({
    where: {
      userId_wordId: {
        userId,
        wordId: parsedInput.wordId,
      },
    },
    select: {
      mastery: true,
    },
  });

  await prisma.userWordStatus.upsert({
    where: {
      userId_wordId: {
        userId,
        wordId: parsedInput.wordId,
      },
    },
    update: {
      studied: true,
      lastStudiedAt: new Date(),
      mastery:
        existingStatus?.mastery && existingStatus.mastery !== MasteryLevel.UNSEEN
          ? existingStatus.mastery
          : MasteryLevel.LEARNING,
    },
    create: {
      userId,
      wordId: parsedInput.wordId,
      studied: true,
      lastStudiedAt: new Date(),
      mastery: MasteryLevel.LEARNING,
    },
  });

  revalidatePath("/");
  revalidatePath(`/study/${parsedInput.unitId}`);

  return {
    redirectTo: parsedInput.nextStep
      ? `/study/${parsedInput.unitId}?step=${parsedInput.nextStep}`
      : "/",
  };
}

export async function submitReviewStep(input: ReviewStepInput) {
  const userId = await requireUserId();
  const parsedInput = reviewStepSchema.parse(input);

  const mastery =
    parsedInput.result === "MASTERED"
      ? MasteryLevel.MASTERED
      : MasteryLevel.NEEDS_REVIEW;

  await prisma.userWordStatus.upsert({
    where: {
      userId_wordId: {
        userId,
        wordId: parsedInput.wordId,
      },
    },
    update: {
      studied: true,
      mastery,
      inMistakeBook: mastery === MasteryLevel.NEEDS_REVIEW,
      lastStudiedAt: new Date(),
    },
    create: {
      userId,
      wordId: parsedInput.wordId,
      studied: true,
      mastery,
      inMistakeBook: mastery === MasteryLevel.NEEDS_REVIEW,
      lastStudiedAt: new Date(),
    },
  });

  revalidatePath("/");
  revalidatePath(`/review/${parsedInput.unitId}`);

  return {
    redirectTo: parsedInput.nextStep
      ? `/review/${parsedInput.unitId}?step=${parsedInput.nextStep}`
      : "/?mode=review",
  };
}

export async function resolveMistakeWord(wordId: string) {
  const userId = await requireUserId();

  await prisma.userWordStatus.upsert({
    where: {
      userId_wordId: {
        userId,
        wordId,
      },
    },
    update: {
      studied: true,
      inMistakeBook: false,
      mastery: MasteryLevel.MASTERED,
      lastStudiedAt: new Date(),
    },
    create: {
      userId,
      wordId,
      studied: true,
      inMistakeBook: false,
      mastery: MasteryLevel.MASTERED,
      lastStudiedAt: new Date(),
    },
  });

  revalidatePath("/");
}
