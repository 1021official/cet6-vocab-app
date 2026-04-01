import Link from "next/link";
import { redirect } from "next/navigation";

import { auth } from "@/auth";
import { loginAction } from "@/app/actions/auth";
import { AuthForm } from "@/components/auth-form";

export default async function LoginPage() {
  const session = await auth();

  if (session?.user?.id) {
    redirect("/");
  }

  return (
    <main className="auth-shell">
      <section className="grid w-full max-w-5xl gap-8 rounded-[2rem] border border-white/70 bg-white/90 p-6 shadow-[0_24px_80px_rgba(18,99,63,0.12)] backdrop-blur sm:p-10 lg:grid-cols-[1.05fr_0.95fr]">
        <div className="rounded-[1.75rem] bg-[radial-gradient(circle_at_top_left,_rgba(34,197,94,0.18),_transparent_46%),linear-gradient(135deg,#f0fdf4,#dcfce7)] p-8">
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-[var(--green-700)]">
            CET-6 Word Flow
          </p>
          <h1 className="mt-5 text-4xl font-semibold leading-tight text-slate-900">
            从高频词开始，分单元稳步建立六级词汇记忆。
          </h1>
          <p className="mt-6 text-base leading-8 text-slate-600">
            登录后即可按单元学习、进行回顾并管理错题记录。每页聚焦一个单词，学习路径更清晰，记忆负担更可控。
          </p>
          <div className="mt-10 grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl bg-white/80 p-4">
              <p className="text-2xl font-semibold text-slate-900">20</p>
              <p className="mt-1 text-sm text-slate-500">每单元 20 个词</p>
            </div>
            <div className="rounded-2xl bg-white/80 p-4">
              <p className="text-2xl font-semibold text-slate-900">3</p>
              <p className="mt-1 text-sm text-slate-500">学习、回顾、错题本</p>
            </div>
          </div>
        </div>

        <div className="rounded-[1.75rem] border border-[var(--green-100)] bg-white p-8">
          <div className="mb-8">
            <h2 className="text-3xl font-semibold text-slate-900">登录账号</h2>
            <p className="mt-3 text-base leading-8 text-slate-500">
              使用邮箱和密码登录，继续你的六级词汇学习进度。
            </p>
          </div>

          <AuthForm mode="login" action={loginAction} />

          <div className="mt-8 text-sm text-slate-400">
            系统已内置示例词库，注册后即可直接开始使用。
          </div>
          <div className="mt-3 text-sm text-slate-500">
            还没有账号？{" "}
            <Link href="/register" className="font-semibold text-[var(--green-700)]">
              前往注册
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
