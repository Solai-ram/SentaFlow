import { Box, Card, Group, Text, ThemeIcon, UnstyledButton } from "@mantine/core";
import { IconArrowDownRight, IconArrowUpRight, IconMinus } from "@tabler/icons-react";
import type { ReactNode } from "react";

const SPARKLINE_HEIGHT = 28;

/** Lightweight inline SVG sparkline so KPI tiles never pull in recharts/d3. */
function MiniSparkline({ data }: { data: (number | null)[] }) {
  const pts = data
    .map((v, i) => (v === null ? null : { i, v }))
    .filter((p): p is { i: number; v: number } => p !== null);
  if (pts.length < 2) return null;

  const min = Math.min(...pts.map((p) => p.v));
  const max = Math.max(...pts.map((p) => p.v));
  const span = max - min || 1;
  const w = 120;
  const h = SPARKLINE_HEIGHT;
  const pad = 2;
  const lastIdx = Math.max(data.length - 1, 1);

  const coords = pts.map((p) => {
    const x = (p.i / lastIdx) * w;
    const y = h - pad - ((p.v - min) / span) * (h - pad * 2);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });
  const line = `M ${coords.join(" L ")}`;
  const firstX = ((pts[0]?.i ?? 0) / lastIdx) * w;
  const lastX = ((pts[pts.length - 1]?.i ?? lastIdx) / lastIdx) * w;
  const area = `${line} L ${lastX.toFixed(1)},${h} L ${firstX.toFixed(1)},${h} Z`;

  return (
    <Box mt="xs" h={SPARKLINE_HEIGHT} aria-hidden="true">
      <svg
        width="100%"
        height={SPARKLINE_HEIGHT}
        viewBox={`0 0 ${w} ${h}`}
        preserveAspectRatio="none"
        style={{ display: "block" }}
        aria-hidden="true"
      >
        <path d={area} fill="var(--mb-text-caption)" fillOpacity={0.08} />
        <path
          d={line}
          fill="none"
          stroke="var(--mb-text-caption)"
          strokeWidth={1.5}
          strokeLinejoin="round"
          strokeLinecap="round"
        />
      </svg>
    </Box>
  );
}

/** How the value sits against a baseline. Tone is good/bad for this measure, not up/down. */
export interface StatComparison {
  text: string;
  tone: "good" | "bad" | "neutral";
  direction: "up" | "down" | "flat";
}

const TONE_COLOR: Record<StatComparison["tone"], string> = {
  good: "success",
  bad: "danger",
  neutral: "var(--mb-text-caption)",
};

const DIRECTION_ICON = {
  up: IconArrowUpRight,
  down: IconArrowDownRight,
  flat: IconMinus,
} as const;

interface StatCardProps {
  label: string;
  value: string | number;
  icon: ReactNode;
  color?: string;
  comparison?: StatComparison;
  /** A short line under the figure — e.g. the day it is for. */
  note?: string;
  /** Daily values behind the number, oldest first; gaps are unknown days. */
  sparkline?: (number | null)[];
  onClick?: () => void;
  actionLabel?: string;
  /** Controls of the tile's own (compare, expand). With these the card is
   *  not one big button — a control inside a button cannot be reached. */
  actions?: ReactNode;
}

/** A KPI tile: label, figure, comparison against a baseline, and an optional sparkline. */
export function StatCard({
  label,
  value,
  icon,
  color = "primary",
  comparison,
  note,
  sparkline,
  onClick,
  actionLabel,
  actions,
}: StatCardProps) {
  const card = (
    <Card className="stat-card" padding="lg" h="100%">
      <Group justify="space-between" mb="sm">
        <Text
          size="xs"
          c="var(--mb-text-caption)"
          fw={500}
          ff="var(--font-mono, 'JetBrains Mono', monospace)"
          style={{ fontSize: 11 }}
        >
          {label}
        </Text>
        <ThemeIcon variant="light" color={color} size={36}>
          {icon}
        </ThemeIcon>
      </Group>
      <Text
        fz={28}
        fw={600}
        lh={1.1}
        c="var(--mb-text-heading)"
        ff="var(--font-display)"
        style={{ fontVariantNumeric: "lining-nums tabular-nums" }}
      >
        {value}
      </Text>
      {comparison && <ComparisonLine comparison={comparison} />}
      {note && (
        <Text size="xs" mt="sm" c="var(--mb-text-caption)">
          {note}
        </Text>
      )}
      {sparkline && sparkline.length > 1 && <MiniSparkline data={sparkline} />}
      {actions && (
        // The tile's own controls sit at its foot, so the figure stays where
        // the eye goes first and every tile in a row lines up.
        <Group justify="space-between" gap={4} mt="auto" pt="xs" wrap="wrap">
          {actions}
        </Group>
      )}
    </Card>
  );

  if (!onClick || actions) return card;

  return (
    <UnstyledButton
      onClick={onClick}
      aria-label={actionLabel ?? `Open ${label}`}
      style={{ display: "block", width: "100%" }}
    >
      {card}
    </UnstyledButton>
  );
}

function ComparisonLine({ comparison }: { comparison: StatComparison }) {
  const Icon = DIRECTION_ICON[comparison.direction];
  // The arrow takes the line's colour; the words carry the meaning on their own.
  return (
    <Group gap={4} mt="sm" wrap="nowrap" c={TONE_COLOR[comparison.tone]}>
      <Icon size={14} stroke={2} aria-hidden />
      <Text size="xs" c="inherit" fw={500}>
        {comparison.text}
      </Text>
    </Group>
  );
}
