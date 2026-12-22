import { Box, type BoxProps } from "@mantine/core";
import { type ComponentType, forwardRef, type SVGProps } from "react";
import CrabChibi from "@/assets/mascot/crab-chibi.svg?react";
import CrabChibiThink from "@/assets/mascot/crab-chibi-think.svg?react";
import CrabGeometric from "@/assets/mascot/crab-geometric.svg?react";
import CrabLine from "@/assets/mascot/crab-line.svg?react";
import CrabMedic from "@/assets/mascot/crab-medic.svg?react";
import styles from "./crab.module.scss";

/**
 * Static SVG MedBrains mark (DotLottie WASM player retired in Phase 3 de-weighting).
 */
export type CrabVariant = "geometric" | "line" | "medic" | "chibi";
export type CrabState = "idle" | "thinking" | "happy";

export interface CrabProps extends Omit<BoxProps, "children"> {
  variant?: CrabVariant;
  state?: CrabState;
  /** Rendered width and height in px. */
  size?: number;
  /** `onBrand` for a mark sitting on a brand fill (white body). */
  tone?: "default" | "onBrand";
  /** Announce the mark; decorative (hidden) when omitted. */
  label?: string;
}

type Art = ComponentType<SVGProps<SVGSVGElement>>;

const ART: Record<CrabVariant, Art> = {
  geometric: CrabGeometric,
  line: CrabLine,
  medic: CrabMedic,
  chibi: CrabChibi,
};

export const Crab = forwardRef<HTMLSpanElement, CrabProps>(function Crab(
  { variant = "geometric", state = "idle", size = 32, tone = "default", label, className, ...rest },
  ref,
) {
  const Svg = variant === "chibi" && state === "thinking" ? CrabChibiThink : ART[variant];
  return (
    <Box
      ref={ref}
      component="span"
      className={[styles.crab, styles[variant], styles[state], styles[tone], className]
        .filter(Boolean)
        .join(" ")}
      data-variant={variant}
      data-state={state}
      w={size}
      h={size}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      {...rest}
    >
      <Svg className={styles.art} focusable="false" aria-hidden="true" />
    </Box>
  );
});
Crab.displayName = "Crab";
