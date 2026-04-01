import { escapeRegExp } from "@/lib/utils";

type WordExampleProps = {
  sentence: string;
  word: string;
  className?: string;
};

export function WordExample({ sentence, word, className }: WordExampleProps) {
  const parts = sentence.split(new RegExp(`(${escapeRegExp(word)})`, "ig"));

  return (
    <p className={className}>
      {parts.map((part, index) =>
        part.toLowerCase() === word.toLowerCase() ? (
          <strong key={`${part}-${index}`} className="font-bold text-slate-900">
            {part}
          </strong>
        ) : (
          <span key={`${part}-${index}`}>{part}</span>
        ),
      )}
    </p>
  );
}
