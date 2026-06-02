"use client";

import * as React from "react";
import { Badge, Box, VStack } from "@chakra-ui/react";
import Drawer from "@/components/drawers/Drawer";
import {
  STANDARD_RADIUS,
  STANDARD_SPACING,
} from "@/lib/theme/standard-design-tokens";
import { getDisplayStatusStyle } from "@/lib/theme/status-display-tokens";
import {
  DrawerDetailField,
  DrawerDetailGrid,
  DrawerDetailHeader,
  DrawerSectionCard,
} from "./DrawerDetailPrimitives";

type DataTableDetailDrawerProps<TData> = {
  title?: React.ReactNode;
  selectedRow: TData | null;
  renderDetail?: (row: TData) => React.ReactNode;
  onClose: () => void;
};

function formatDetailLabel(value: string) {
  return value
    .replace(/([A-Z])/g, " $1")
    .replace(/_/g, " ")
    .trim()
    .replace(/\w\S*/g, (text) => {
      const upperWords = ["ID", "NO", "OR", "SI", "LPA", "DRS"];
      return upperWords.includes(text.toUpperCase())
        ? text.toUpperCase()
        : text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
    });
}

function getStatusEntry(row: Record<string, any>) {
  return Object.entries(row).find(([key, value]) => {
    return (
      key.toLowerCase() === "status" &&
      value !== null &&
      value !== undefined
    );
  });
}

function getPrimaryEntry(row: Record<string, any>) {
  return (
    Object.entries(row).find(([key, value]) => {
      return (
        key.toLowerCase() !== "status" &&
        value !== null &&
        value !== undefined &&
        value !== ""
      );
    }) ?? Object.entries(row)[0]
  );
}

function renderDetailValue(value: unknown) {
  if (value === null || value === undefined || value === "") {
    return "-";
  }

  if (value instanceof Date) {
    return value.toLocaleDateString("en-US");
  }

  if (typeof value === "object") {
    return JSON.stringify(value);
  }

  return String(value);
}

export function DataTableDetailDrawer<TData>({
  title,
  selectedRow,
  renderDetail,
  onClose,
}: DataTableDetailDrawerProps<TData>) {
  return (
    <Drawer
      title={typeof title === "string" ? title : "Details"}
      open={!!selectedRow}
      onOpenChange={(open: any) => {
        if (!open) {
          onClose();
        }
      }}
    >
      {selectedRow && renderDetail ? (
        <Box p={{ base: 3, md: 4 }}>{renderDetail(selectedRow)}</Box>
      ) : selectedRow ? (
        <Box p={{ base: 3, md: 4 }}>
          {(() => {
            const row = selectedRow as Record<string, any>;
            const statusEntry = getStatusEntry(row);
            const primaryEntry = getPrimaryEntry(row);
            const status = statusEntry ? String(statusEntry[1]) : null;
            const statusStyle = status ? getDisplayStatusStyle(status) : null;
            const detailTitle =
              typeof title === "string" ? title : "Record Information";

            return (
              <VStack align="stretch" gap={STANDARD_SPACING.md}>
                <DrawerDetailHeader
                  eyebrow={detailTitle}
                  title={renderDetailValue(primaryEntry?.[1])}
                  badge={
                    status && statusStyle ? (
                      <Badge
                        bg={statusStyle.bg}
                        color={statusStyle.color}
                        borderColor={statusStyle.borderColor}
                        borderWidth={statusStyle.borderWidth}
                        borderRadius={STANDARD_RADIUS.sm}
                        fontWeight={statusStyle.fontWeight}
                        px={2}
                        py={0.5}
                        flexShrink={0}
                      >
                        {status}
                      </Badge>
                    ) : undefined
                  }
                />

                <DrawerSectionCard title="Request Details">
                  <DrawerDetailGrid>
                    {Object.entries(row).map(([key, value]) => (
                      <DrawerDetailField
                        key={key}
                        label={formatDetailLabel(key)}
                        value={
                          key.toLowerCase() === "status" && statusStyle
                            ? undefined
                            : renderDetailValue(value)
                        }
                        valueNode={
                          key.toLowerCase() === "status" && statusStyle ? (
                            <Badge
                              bg={statusStyle.bg}
                              color={statusStyle.color}
                              borderColor={statusStyle.borderColor}
                              borderWidth={statusStyle.borderWidth}
                              borderRadius={STANDARD_RADIUS.sm}
                              fontWeight={statusStyle.fontWeight}
                              px={2}
                              py={0.5}
                            >
                              {renderDetailValue(value)}
                            </Badge>
                          ) : undefined
                        }
                      />
                    ))}
                  </DrawerDetailGrid>
                </DrawerSectionCard>
              </VStack>
            );
          })()}
        </Box>
      ) : null}
    </Drawer>
  );
}
