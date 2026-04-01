"use client";

import Link from "next/link";
import { useActionState } from "react";

import type { AuthActionState } from "@/app/actions/auth";
import { SubmitButton } from "@/components/submit-button";

type AuthFormProps = {
  mode: "login" | "register";
  action: (
    state: AuthActionState,
    formData: FormData,
  ) => Promise<AuthActionState>;
};

const initialState: AuthActionState = {};

export function AuthForm({ mode, action }: AuthFormProps) {
  const [state, formAction] = useActionState(action, initialState);
  const isRegister = mode === "register";

  return (
    <form action={formAction} className="space-y-5">
      {isRegister ? (
        <label className="block space-y-2">
          <span className="text-sm font-medium text-slate-700">昵称</span>
          <input
            name="name"
            type="text"
            required
            placeholder="例如：Green Learner"
            className="h-12 w-full rounded-2xl border border-[var(--green-200)] bg-white px-4 text-sm outline-none transition placeholder:text-slate-400 focus:border-[var(--green-500)]"
          />
        </label>
      ) : null}

      <label className="block space-y-2">
        <span className="text-sm font-medium text-slate-700">邮箱</span>
        <input
          name="email"
          type="email"
          required
          placeholder="you@example.com"
          className="h-12 w-full rounded-2xl border border-[var(--green-200)] bg-white px-4 text-sm outline-none transition placeholder:text-slate-400 focus:border-[var(--green-500)]"
        />
      </label>

      <label className="block space-y-2">
        <span className="text-sm font-medium text-slate-700">密码</span>
        <input
          name="password"
          type="password"
          required
          minLength={6}
          placeholder="至少 6 位"
          className="h-12 w-full rounded-2xl border border-[var(--green-200)] bg-white px-4 text-sm outline-none transition placeholder:text-slate-400 focus:border-[var(--green-500)]"
        />
      </label>

      {state.error ? (
        <p className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {state.error}
        </p>
      ) : null}

      <div className="space-y-3 pt-2">
        <SubmitButton pendingLabel={isRegister ? "正在注册..." : "正在登录..."}>
          {isRegister ? "创建账号并开始学习" : "登录并继续学习"}
        </SubmitButton>

        <p className="text-sm text-slate-500">
          {isRegister ? "已有账号？" : "还没有账号？"}{" "}
          <Link
            href={isRegister ? "/login" : "/register"}
            className="font-semibold text-[var(--green-700)]"
          >
            {isRegister ? "前往登录" : "立即注册"}
          </Link>
        </p>
      </div>
    </form>
  );
}
