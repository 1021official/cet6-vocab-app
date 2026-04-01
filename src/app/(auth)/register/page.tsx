import Link from "next/link";
import { redirect } from "next/navigation";

import { auth } from "@/auth";
import { registerAction } from "@/app/actions/auth";
import { AuthForm } from "@/components/auth-form";

export default async function RegisterPage() {
  const session = await auth();

  if (session?.user?.id) {
    redirect("/");
  }

  return (
    <main className="auth-shell">
      <section className="grid w-full max-w-5xl gap-8 rounded-[2rem] border border-white/70 bg-white/90 p-6 shadow-[0_24px_80px_rgba(18,99,63,0.12)] backdrop-blur sm:p-10 lg:grid-cols-[1.05fr_0.95fr]">
        <div className="rounded-[1.75rem] bg-[radial-gradient(circle_at_top_left,_rgba(34,197,94,0.18),_transparent_46%),linear-gradient(135deg,#f0fdf4,#dcfce7)] p-8">
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-[var(--green-700)]">
            Start Fresh
          </p>
          <h1 className="mt-5 text-4xl font-semibold leading-tight text-slate-900">
            创建个人学习账号，系统化记录六级词汇进度。
          </h1>
          <p className="mt-6 text-base leading-8 text-slate-600">
            注册后将自动登录，并进入单元首页。你可以先完成学习，再通过回顾与错题本持续巩固记忆。
          </p>
          <div className="mt-10 rounded-[1.5rem] border border-white/70 bg-white/80 p-5">
            <p className="text-sm font-medium text-slate-500">当前版本支持</p>
            <ul className="mt-3 space-y-2 text-sm leading-7 text-slate-700">
              <li>按考试频率排序并分单元学习</li>
              <li>回顾时先隐藏中文释义，再进行自测判断</li>
              <li>将未掌握单词自动收录到错题本</li>
            </ul>
          </div>
        </div>

        <div className="rounded-[1.75rem] border border-[var(--green-100)] bg-white p-8">
          <div className="mb-8">
            <h2 className="text-3xl font-semibold text-slate-900">创建账号</h2>
            <p className="mt-3 text-base leading-8 text-slate-500">
              填写昵称、邮箱和密码后即可开始使用。
            </p>
          </div>

          <AuthForm mode="register" action={registerAction} />

          <div className="mt-8 text-sm text-slate-500">
            已有账号？{" "}
            <Link href="/login" className="font-semibold text-[var(--green-700)]">
              返回登录
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
