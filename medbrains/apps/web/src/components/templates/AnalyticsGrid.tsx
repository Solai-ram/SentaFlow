import { Box, SimpleGrid, Stack } from "@mantine/core";
import type { ReactNode } from "react";
import { PageHeader } from "@/components/PageHeader";

export interface AnalyticsGridProps {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
  /** Date-range / department / facility filter bar. */
  toolbar?: ReactNode;
  /** Top KPI stat tiles. */
  kpis?: ReactNode;
  /** Main chart/table panels. */
  children: ReactNode;
  /** KPI grid columns on desktop (default 4). */
  kpiColumns?: number;
}

/**
 * Canonical dashboard & analytics layout with consistent KPI rhythm
 * and clean toolbar spacing.
 */
export function AnalyticsGrid({
  title,
  subtitle,
  actions,
  toolbar,
  kpis,
  children,
  kpiColumns = 4,
}: AnalyticsGridProps) {
  return (
    <Stack gap="var(--mb-density-gap, 12px)" className="page-content">
      <PageHeader title={title} subtitle={subtitle} actions={actions} />
      {toolbar && <Box>{toolbar}</Box>}
      {kpis && (
        <SimpleGrid cols={{ base: 1, sm: 2, lg: kpiColumns }} spacing="sm">
          {kpis}
        </SimpleGrid>
      )}
      <Box>{children}</Box>
    </Stack>
  );
}

