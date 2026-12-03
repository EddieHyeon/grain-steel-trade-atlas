import type { ComponentType, HTMLAttributes, SVGAttributes } from "react";
import { Globe } from "lucide-react";
import {
  AE, AT, BE, BG, BR, CH, CN, CY, CZ, DE, DK, EE, ES, EU, FI, FR, GR, HR, HU, IE,
  IN, IT, JP, KR, LT, LU, LV, MT, NL, PL, PT, RO, RS, RU, SA, SE, SI, SK, TR, US,
} from "country-flag-icons/react/3x2";
import { COUNTRY_NAMES } from "@/lib/goes/constants";
import { cn } from "@/lib/utils";

type FlagIcon = ComponentType<HTMLAttributes<HTMLElement & SVGElement> & SVGAttributes<HTMLElement & SVGElement>>;

const FLAGS: Record<string, FlagIcon> = {
  EU, AT, BE, BG, CY, CZ, DE, DK, EE, ES, FI, FR, GR, HR, HU, IE, IT, LT,
  LU, LV, MT, NL, PL, PT, RO, SE, SI, SK, JP, CN, KR, US, RU, BR, TR, IN,
  AE, CH, RS, SA,
};

const SIZES = {
  sm: "h-3.5 w-[21px] rounded-[2px]",
  md: "h-4 w-6 rounded-[3px]",
  lg: "h-6 w-9 rounded-[4px]",
} as const;

export function CountryFlag({
  code,
  size = "sm",
  className,
}: {
  code: string;
  size?: keyof typeof SIZES;
  className?: string;
}) {
  const Flag = FLAGS[code];
  const label = COUNTRY_NAMES[code] ?? code;
  return (
    <span
      title={label}
      aria-hidden="true"
      className={cn(
        "inline-flex shrink-0 items-center justify-center overflow-hidden border border-border/80 bg-muted/40 align-middle shadow-2xs",
        SIZES[size],
        className,
      )}
    >
      {Flag ? (
        <Flag className="h-full w-full object-cover" />
      ) : (
        <Globe className="h-3/4 w-3/4 text-muted-foreground" />
      )}
    </span>
  );
}