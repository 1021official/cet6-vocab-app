export function cn(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

export function escapeRegExp(input: string) {
  return input.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function clampStep(step: number, count: number) {
  if (Number.isNaN(step) || step < 1) {
    return 1;
  }

  if (step > count) {
    return count;
  }

  return step;
}

export function formatUnitLabel(order: number) {
  return `Unit ${order}`;
}

export function getInitials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}
