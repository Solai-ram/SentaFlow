import { Box, Paper, Stack } from "@mantine/core";
import type { ReactNode } from "react";
import { PageHeader } from "@/components/PageHeader";

export interface WorklistPageProps {
  /** Page heading shown in the canonical PageHeader. */
  title: string;
  subtitle?: string;
  description?: string;
  icon?: ReactNode;
  /** Primary/secondary header actions (e.g. "+ New", export). */
  actions?: ReactNode;
  /** Optional KPI summary strip above the filter bar. */
  summary?: ReactNode;
  /** Single-row search / filter / view-toggle bar. */
  filters?: ReactNode;
  /** Primary DataTable, board, or list content. */
  children: ReactNode;
  /** Optional right/bottom footer (pagination, totals). */
  footer?: ReactNode;
  /** Set false if the first child already draws its own top border. */
  divider?: boolean;
}

/**
 * Canonical worklist/register page template (queues, directories, logs, billing lists).
 * Enforces consistent vertical rhythm without altering underlying data or routes.
 */
export function WorklistPage({
  title,
  subtitle,
  description,
  icon,
  actions,
  summary,
  filters,
  children,
  footer,
  divider = true,
}: WorklistPageProps) {
  return (
    <Stack gap="var(--mb-density-gap, 12px)" className="page-content">
      <PageHeader
        title={title}
        subtitle={subtitle}
        description={description}
        icon={icon}
        actions={actions}
        divider={divider}
      />
      {summary && <Box>{summary}</Box>}
      {filters && (
        <Paper p="sm" withBorder>
          {filters}
        </Paper>
      )}
      <Box>{children}</Box>
      {footer && <Box>{footer}</Box>}
    </Stack>
  );
}

