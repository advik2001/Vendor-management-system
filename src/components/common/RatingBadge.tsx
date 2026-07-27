import { Star } from "lucide-react";
import { formatRating } from "@/utils/formatters";
import { cn } from "@/utils/cn";

interface RatingBadgeProps {
  rating: number;
  className?: string;
}

export function RatingBadge({ rating, className }: RatingBadgeProps) {
  return (
    <span className={cn("inline-flex items-center gap-1 text-sm font-medium text-neutral-700", className)}>
      <Star className="h-3.5 w-3.5 fill-warning-500 text-warning-500" aria-hidden="true" />
      {formatRating(rating)}
    </span>
  );
}
