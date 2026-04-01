"use server";

import bcrypt from "bcryptjs";
import { AuthError } from "next-auth";

import { prisma } from "@/lib/prisma";
import { authSchema, registerSchema } from "@/lib/validations";
import { signIn, signOut } from "@/auth";

export type AuthActionState = {
  error?: string;
};

export async function loginAction(
  _previousState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const parsedResult = authSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsedResult.success) {
    return {
      error: parsedResult.error.issues[0]?.message ?? "登录信息格式不正确。",
    };
  }

  try {
    await signIn("credentials", {
      email: parsedResult.data.email,
      password: parsedResult.data.password,
      redirectTo: "/",
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return {
        error: "邮箱或密码不正确，请重新输入。",
      };
    }

    throw error;
  }

  return {};
}

export async function registerAction(
  _previousState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const parsedResult = registerSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsedResult.success) {
    return {
      error: parsedResult.error.issues[0]?.message ?? "注册信息格式不正确。",
    };
  }

  const { name, email, password } = parsedResult.data;

  const existingUser = await prisma.user.findUnique({
    where: {
      email,
    },
    select: {
      id: true,
    },
  });

  if (existingUser) {
    return {
      error: "该邮箱已注册，请直接登录。",
    };
  }

  const passwordHash = await bcrypt.hash(password, 12);

  await prisma.user.create({
    data: {
      name,
      email,
      passwordHash,
    },
  });

  await signIn("credentials", {
    email,
    password,
    redirectTo: "/",
  });

  return {};
}

export async function logoutAction() {
  await signOut({
    redirectTo: "/login",
  });
}
