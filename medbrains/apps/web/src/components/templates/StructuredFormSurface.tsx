import { Divider, Group, Stack, Text } from "@mantine/core";
import type { ReactNode } from "react";

export interface StructuredFormSurfaceProps {
  /** Grouped form sections. */
  children: ReactNode;
  /** Sticky or bottom action bar (Cancel / Save / Primary CTA). */
  footer?: ReactNode;
  /** Optional descriptive lead text above the form sections. */
  description?: string;
}

/**
 * Canonical form surface for modals, drawers, and multi-section editors.
 * Provides consistent section spacing and footer separation.
 */
export function StructuredFormSurface({
  children,
  footer,
  description,
}: StructuredFormSurfaceProps) {
  return (
    <Stack gap="md">
      {description && (
        <Text size="sm" c="var(--mb-text-secondary)">
          {description}
        </Text>
      )}
      <Stack gap="md">{children}</Stack>
      {footer && (
        <>
          <Divider />
          <Group justify="flex-end" gap="xs">
            {footer}
          </Group>
        </>
      )}
    </Stack>
  );
}

