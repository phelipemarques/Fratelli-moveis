import { Star } from "lucide-react";

/** Estrelas proporcionais à nota (4,9 → a última preenchida em 90%). */
export function Stars({ rating, className = "h-4 w-4", itemProps }: { rating: number; className?: string; itemProps?: Record<string, unknown> }) {
  return (
    <span className="flex gap-1" aria-hidden="true">
      {Array.from({ length: 5 }).map((_, i) => {
        const fill = Math.max(0, Math.min(1, rating - i));
        return (
          <span key={i} className="relative inline-block" {...itemProps}>
            <Star className={`${className} text-gold/35`} />
            <span className="absolute inset-y-0 left-0 overflow-hidden" style={{ width: `${fill * 100}%` }}>
              <Star className={`${className} fill-current text-gold-light`} />
            </span>
          </span>
        );
      })}
    </span>
  );
}
