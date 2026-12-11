import CategoryIcon from "@/components/CategoryIcon";
import { cn } from "@/lib/utils";

/** Shown instead of a stock photo when an ad has no images. */
export default function AdPlaceholder({
  title,
  icon,
  className,
}: {
  title: string;
  icon: string;
  className?: string;
}) {
  const initial = title.trim().charAt(0).toUpperCase() || "U";
  return (
    <div
      className={cn(
        "relative flex h-full w-full items-center justify-center overflow-hidden bg-secondary",
        className
      )}
    >
      <span
        aria-hidden="true"
        className="absolute -bottom-6 -right-2 font-display text-[9rem] font-extrabold leading-none text-primary/15"
      >
        {initial}
      </span>
      <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl border border-primary/30 bg-background/60 text-primary">
        <CategoryIcon icon={icon} className="h-6 w-6" />
      </div>
    </div>
  );
}
