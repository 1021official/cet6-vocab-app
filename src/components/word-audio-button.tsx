"use client";

import { Volume2 } from "lucide-react";
import { useEffect } from "react";

type WordAudioButtonProps = {
  text: string;
  title?: string;
  lang?: string;
  rate?: number;
};

export function WordAudioButton({
  text,
  title = "播放标准发音",
  lang = "en-US",
  rate = 0.92,
}: WordAudioButtonProps) {
  const supported =
    typeof window === "undefined" ? true : "speechSynthesis" in window;

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const handlePlay = () => {
    if (!supported || typeof window === "undefined") {
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang;
    utterance.rate = rate;
    utterance.pitch = 1;
    window.speechSynthesis.speak(utterance);
  };

  return (
    <button
      type="button"
      onClick={handlePlay}
      disabled={!supported}
      title={supported ? title : "当前浏览器暂不支持语音朗读"}
      className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-[var(--green-200)] bg-[var(--green-50)] text-[var(--green-700)] transition hover:border-[var(--green-400)] hover:bg-white disabled:cursor-not-allowed disabled:opacity-50"
    >
      <Volume2 className="h-5 w-5" />
    </button>
  );
}
