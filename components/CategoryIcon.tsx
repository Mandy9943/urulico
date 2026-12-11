import { iconMap } from "@/utils/const";
import { Sparkles } from "lucide-react";

export default function CategoryIcon({
  icon,
  className,
}: {
  icon: string;
  className?: string;
}) {
  const Icon = iconMap[icon] ?? Sparkles;
  return <Icon className={className} aria-hidden="true" />;
}
