import { ICONS, type IconName } from "@/lib/icons";

export function Icon({ name, className = "size-5", strokeWidth = 1.75 }: { name: IconName; className?: string; strokeWidth?: number }) {
  const Component = ICONS[name];
  return <Component aria-hidden="true" focusable="false" className={className} strokeWidth={strokeWidth} />;
}
