"use client";

import { useEffect, useState } from "react";

const motivationalTitles = [
  "今天的积累，正在悄悄拉开你和过去的距离。",
  "你现在背下的每一个词，都会在未来替你发光。",
  "把今天学扎实，结果会在看不见的地方慢慢发生。",
  "哪怕只前进一点点，坚持也会把普通一天变得不普通。",
  "所有稳定的进步，都是一页一页认真走出来的。",
  "你付出的每一次专注，都会在某个时刻回报你。",
];

export function MotivationalTitle() {
  const [title, setTitle] = useState(motivationalTitles[0]);

  useEffect(() => {
    const frameId = window.requestAnimationFrame(() => {
      const nextTitle =
        motivationalTitles[Math.floor(Math.random() * motivationalTitles.length)];
      setTitle(nextTitle);
    });

    return () => window.cancelAnimationFrame(frameId);
  }, []);

  return (
    <h1 className="mt-4 text-4xl font-semibold leading-tight text-slate-900 sm:text-5xl">
      {title}
    </h1>
  );
}
