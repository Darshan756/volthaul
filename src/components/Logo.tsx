import { BRAND } from "../brand";
import { colors } from "../theme/tokens";

// The mark (rule 14): a route line ending in a drop point, in the brand colours.
export function Logo() {
  return (
    <span className="flex items-center gap-2">
      <svg aria-hidden="true" viewBox="0 0 32 32" className="h-8 w-8">
        <rect width="32" height="32" rx="8" fill={colors.primary.DEFAULT} />
        <path d="M7 21h11l7-9" stroke={colors.accent.onMap} strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="25" cy="12" r="2.5" fill={colors.white} />
      </svg>
      <span className="text-h3 font-semibold">{BRAND.short}</span>
    </span>
  );
}
