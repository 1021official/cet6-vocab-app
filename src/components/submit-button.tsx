"use client";

import { useFormStatus } from "react-dom";

type SubmitButtonProps = {
  children: React.ReactNode;
  pendingLabel: string;
};

export function SubmitButton({ children, pendingLabel }: SubmitButtonProps) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex h-12 items-center justify-center rounded-2xl bg-[var(--green-600)] px-5 text-sm font-semibold text-white transition hover:bg-[var(--green-700)] disabled:cursor-not-allowed disabled:bg-[var(--green-300)]"
    >
      {pending ? pendingLabel : children}
    </button>
  );
}
