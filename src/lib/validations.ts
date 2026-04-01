import { z } from "zod";

export const authSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("请输入有效的邮箱地址"),
  password: z
    .string()
    .min(6, "密码长度至少为 6 位")
    .max(64, "密码长度不能超过 64 位"),
});

export const registerSchema = authSchema.extend({
  name: z
    .string()
    .trim()
    .min(2, "昵称长度至少为 2 个字符")
    .max(24, "昵称长度不能超过 24 个字符"),
});

export const studyStepSchema = z.object({
  wordId: z.string().min(1),
  unitId: z.string().min(1),
  nextStep: z.number().int().positive().nullable(),
});

export const reviewStepSchema = studyStepSchema.extend({
  result: z.enum(["MASTERED", "NEEDS_REVIEW"]),
});
