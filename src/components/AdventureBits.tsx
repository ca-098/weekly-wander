import { INTERESTS } from "@/lib/options";
import type { Size } from "@/lib/adventures";

const SIZE_STYLE: Record<Size, string> = {
  simple: "bg-size-simple",
  medium: "bg-size-medium",
  large: "bg-size-large",
};

export function SizePill({ size }: { size: Size }) {
  return (
    <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold capitalize text-white ${SIZE_STYLE[size]}`}>
      {size}
    </span>
  );
}

export function FeaturedTag() {
  return (
    <span className="rounded-full bg-sunset-soft px-2 py-0.5 text-[11px] font-bold text-bark">★ Featured</span>
  );
}

export function categoryLabel(value: string) {
  const i = INTERESTS.find((x) => x.value === value);
  return i ? `${i.emoji} ${i.label}` : value;
}

export function budgetLabel(budget: string) {
  return budget === "free" ? "Free" : budget;
}
