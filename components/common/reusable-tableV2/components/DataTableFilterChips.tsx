"use client";

import * as React from "react";
import type {
  ColumnFiltersState,
  Table as TanStackTable,
} from "@tanstack/react-table";
import { Box, Button, HStack, IconButton, Text } from "@chakra-ui/react";
import { X } from "lucide-react";
import { BRAND_COLORS } from "@/lib/theme/brand-colors";
import {
  STANDARD_BUTTON_STYLES,
  STANDARD_CARD_ELEVATION_TOKENS,
  STANDARD_ICON_BUTTON_STYLES,
  STANDARD_RADIUS,
} from "@/lib/theme/standard-design-tokens";

type DataTableFilterChipsProps<TData> = {
  table: TanStackTable<TData>;
  columnFilters: ColumnFiltersState;
};

export function DataTableFilterChips<TData>({
  table,
  columnFilters,
}: DataTableFilterChipsProps<TData>) {
  if (columnFilters.length === 0) return null;

  return (
    <Box
      px={{ base: 4, md: 5 }}
      py={3}
      borderBottomWidth="1px"
      borderColor={BRAND_COLORS.neutralBorder}
      bg={BRAND_COLORS.subtleBg}
    >
      <HStack gap={2} wrap="wrap">
        <Text fontSize="xs" color="gray.500" fontWeight="700">
          Filters:
        </Text>

        {columnFilters.map((filter) => {
          const values = Array.isArray(filter.value)
            ? (filter.value as string[])
            : [String(filter.value)];

          const columnName = String(filter.id)
            .replace(/([A-Z])/g, " $1")
            .replace(/_/g, " ");

          return values.map((value) => (
            <HStack
              key={`${filter.id}-${value}`}
              px={2.5}
              py={1}
              borderRadius={STANDARD_RADIUS.full}
              bg={BRAND_COLORS.white}
              borderWidth="1px"
              borderColor={BRAND_COLORS.neutralBorder}
              color="gray.700"
              fontSize="xs"
              fontWeight="600"
              gap={1}
              boxShadow={STANDARD_CARD_ELEVATION_TOKENS.default.shadow}
            >
              <Text color="gray.500" textTransform="capitalize">
                {columnName}:
              </Text>

              <Text>{value}</Text>

              <IconButton
                aria-label={`Remove ${columnName} filter ${value}`}
                title={`Remove ${columnName} filter ${value}`}
                variant="ghost"
                size="2xs"
                boxSize="24px"
                minW="24px"
                borderRadius={STANDARD_ICON_BUTTON_STYLES.sm.borderRadius}
                type="button"
                onClick={() => {
                  const next = values.filter((item) => item !== value);
                  const column = table.getColumn(filter.id);

                  column?.setFilterValue(next.length > 0 ? next : undefined);
                }}
              >
                <X size={11} />
              </IconButton>
            </HStack>
          ));
        })}

        <Button
          variant="ghost"
          size="xs"
          {...STANDARD_BUTTON_STYLES.sm}
          fontSize="xs"
          color="gray.600"
          type="button"
          onClick={() => table.resetColumnFilters()}
        >
          Clear all
        </Button>
      </HStack>
    </Box>
  );
}
