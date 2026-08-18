import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * The shadcn convention: join class names, then let tailwind-merge resolve
 * conflicts so a caller's `className` can override a component's defaults
 * instead of racing it on source order.
 *
 * This project is not a shadcn install — it exists because the vendored
 * components under `components/ui/` import it.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
