import { Box, Paper, Stack } from "@mantine/core";
import type { ReactNode } from "react";

export interface ClinicalWorkbenchProps {
  /** Sticky patient/encounter identity bar (UHID, allergies, status, quick actions). */
  banner: ReactNode;
  /** Optional secondary navigation (tabs, section rail, or OverflowTabBar). */
  navigation?: ReactNode;
  /** Optional clinical alert / HITL / statutory lock strip above the workspace. */
  alerts?: ReactNode;
  /** Main clinical workspace (notes, vitals, orders, Rx). */
  children: ReactNode;
  /** Optional sticky bottom action bar (Save / Sign / Finish Visit). */
  footer?: ReactNode;
}

/**
 * Canonical clinical workbench template for OPD encounters, Patient Detail,
 * IPD charts, and Emergency views. Keeps patient identity and allergy alerts
 * anchored without adding visual noise.
 */
export function ClinicalWorkbench({
  banner,
  navigation,
  alerts,
  children,
  footer,
}: ClinicalWorkbenchProps) {
  return (
    <Stack gap="var(--mb-density-gap, 12px)" className="page-content">
      <Paper
        p="sm"
        withBorder
        style={{
          position: "sticky",
          top: "var(--app-shell-header-height, 52px)",
          zIndex: "var(--mb-z-sticky, 100)",
        }}
      >
        {banner}
      </Paper>
      {alerts && <Box>{alerts}</Box>}
      {navigation && <Box>{navigation}</Box>}
      <Box>{children}</Box>
      {footer && (
        <Paper
          p="sm"
          withBorder
          style={{
            position: "sticky",
            bottom: 0,
            zIndex: "var(--mb-z-sticky, 100)",
          }}
        >
          {footer}
        </Paper>
      )}
    </Stack>
  );
}

