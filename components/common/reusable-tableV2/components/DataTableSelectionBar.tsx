"use client";

import * as React from "react";
import { Box, Button, Flex, HStack, Text } from "@chakra-ui/react";
import { X } from "lucide-react";
import type { RowAction } from "../types";
import { BRAND_COLORS } from "@/lib/theme/brand-colors";
import {
  STANDARD_BUTTON_STYLES,
  STANDARD_CARD_ELEVATION_TOKENS,
  STANDARD_RADIUS,
} from "@/lib/theme/standard-design-tokens";

type DataTableSelectionBarProps<TData> = {
  selectedCount: number;
  selectedRows: TData[];
  bulkActions?: RowAction<TData[]>[];
  onClearSelection: () => void;

  /**
   * Desktop: float inside table container.
   * Mobile: fixed at bottom of viewport.
   */
  floating?: boolean;
};

export function DataTableSelectionBar<TData>({
  selectedCount,
  selectedRows,
  bulkActions,
  onClearSelection,
  floating = false,
}: DataTableSelectionBarProps<TData>) {
  const [pendingActionId, setPendingActionId] = React.useState<string | null>(
    null,
  );

  if (selectedCount === 0) return null;

  const handleBulkAction = async (action: RowAction<TData[]>) => {
    setPendingActionId(action.id);

    try {
      const result = await action.onClick(selectedRows);

      if (result !== false) {
        onClearSelection();
      }
    } finally {
      setPendingActionId(null);
    }
  };

  const content = (
    <Flex
      align={{ base: "stretch", sm: "center" }}
      justify="space-between"
      direction={{ base: "column", sm: "row" }}
      gap={3}
    >
      <HStack justify="space-between">
        <Text fontSize="sm" fontWeight="700" role="status" aria-live="polite">
          {selectedCount} selected
        </Text>

        <Button
          display={{ base: "inline-flex", sm: "none" }}
          variant="ghost"
          size="xs"
          {...STANDARD_BUTTON_STYLES.sm}
          type="button"
          onClick={onClearSelection}
        >
          Clear
        </Button>
      </HStack>

      <HStack gap={2} w={{ base: "full", sm: "auto" }}>
        {bulkActions?.map((action) => (
          <Button
            key={action.id}
            size="sm"
            flex={{ base: 1, sm: "unset" }}
            variant={action.variant === "destructive" ? "outline" : "solid"}
            {...STANDARD_BUTTON_STYLES.md}
            bg={
              action.variant === "destructive"
                ? undefined
                : BRAND_COLORS.primaryGreen
            }
            color={
              action.variant === "destructive"
                ? BRAND_COLORS.destructiveRed
                : "white"
            }
            borderColor={
              action.variant === "destructive"
                ? BRAND_COLORS.destructiveRed
                : BRAND_COLORS.primaryGreen
            }
            _hover={{
              bg:
                action.variant === "destructive"
                  ? BRAND_COLORS.errorBg
                  : BRAND_COLORS.darkGreen,
              borderColor:
                action.variant === "destructive"
                  ? BRAND_COLORS.destructiveRed
                  : BRAND_COLORS.darkGreen,
            }}
            disabled={!!pendingActionId}
            loading={pendingActionId === action.id}
            type="button"
            onClick={() => {
              void handleBulkAction(action);
            }}
          >
            {action.icon && <action.icon size={15} />}
            {action.label}
          </Button>
        ))}

        <Button
          display={{ base: "none", sm: "inline-flex" }}
          variant="ghost"
          size="sm"
          {...STANDARD_BUTTON_STYLES.md}
          minW="80px"
          type="button"
          onClick={onClearSelection}
        >
          Clear
        </Button>
      </HStack>
    </Flex>
  );

  if (!floating) {
    return (
      <Box
        px={{ base: 4, md: 5 }}
        py={3}
        borderBottomWidth="1px"
        borderColor={BRAND_COLORS.neutralBorder}
        bg={BRAND_COLORS.subtleBg}
      >
        {content}
      </Box>
    );
  }

  return (
    <Box
      position={{ base: "fixed", md: "absolute" }}
      left={{ base: 0, md: "50%" }}
      right={{ base: 0, md: "auto" }}
      bottom={{ base: 0, md: 4 }}
      transform={{ base: "none", md: "translateX(-50%)" }}
      zIndex={50}
      px={{ base: 0, md: 4 }}
      pb={{ base: "env(safe-area-inset-bottom)", md: 0 }}
      pointerEvents="none"
    >
      <Box
        pointerEvents="auto"
        bg={BRAND_COLORS.white}
        borderWidth="1px"
        borderColor={BRAND_COLORS.neutralBorder}
        borderRadius={{ base: 0, md: STANDARD_RADIUS.md }}
        boxShadow={STANDARD_CARD_ELEVATION_TOKENS.modalFloating.shadow}
        px={{ base: 4, md: 4 }}
        py={3}
      >
        {content}
      </Box>
    </Box>
  );
}
