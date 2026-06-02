"use client";

import * as React from "react";
import type { Table as TanStackTable } from "@tanstack/react-table";
import {
  Badge,
  Box,
  Button,
  Checkbox,
  HStack,
  IconButton,
  Text,
  VStack,
} from "@chakra-ui/react";
import { ChevronRight, Eye } from "lucide-react";

import type {
  DataTableFeatures,
  DataTableMobileConfig,
  RowAction,
} from "../types";
import { DataTableRowActions } from "./DataTableRowActions";
import { DataTableEmptyState } from "./DataTableEmptyState";
import { BRAND_COLORS } from "@/lib/theme/brand-colors";
import {
  STANDARD_BUTTON_STYLES,
  STANDARD_CARD_ELEVATION_TOKENS,
  STANDARD_ICON_BUTTON_STYLES,
  STANDARD_RADIUS,
  STANDARD_TRANSITIONS,
} from "@/lib/theme/standard-design-tokens";

type DataTableMobileCardsProps<TData> = {
  table: TanStackTable<TData>;
  features: Required<DataTableFeatures>;
  mobileConfig: DataTableMobileConfig<TData>;

  rowActions?: RowAction<TData>[];
  emptyState?: React.ReactNode;
  loadingState?: React.ReactNode;
  errorState?: React.ReactNode;
  isLoading?: boolean;
  error?: React.ReactNode;
  onRetry?: () => void;
  hasActiveFilters?: boolean;
  hasActiveSearch?: boolean;
  onRowActivate: (rowId: string, row: TData) => void;
};

function formatLabel(value: string) {
  return value
    .replace(/([A-Z])/g, " $1")
    .replace(/_/g, " ")
    .trim()
    .replace(/\w\S*/g, (text) => {
      const upperWords = ["ID", "NO", "OR", "SI", "LPA"];

      if (upperWords.includes(text.toUpperCase())) {
        return text.toUpperCase();
      }

      return text.charAt(0).toUpperCase() + text.slice(1);
    });
}

function getLabel<TData>(
  field: keyof TData & string,
  labelMap?: Partial<Record<keyof TData & string, string>>,
) {
  return labelMap?.[field] ?? formatLabel(field);
}

function getFieldValue<TData>(row: TData, field?: keyof TData & string) {
  if (!field) return undefined;

  return (row as Record<string, any>)[field];
}

function renderValue(value: unknown) {
  if (value === null || value === undefined || value === "") return "-";

  if (typeof value === "number") {
    return value.toLocaleString();
  }

  return String(value);
}

function getDisplayValue<TData>(
  row: TData,
  field: keyof TData & string,
  mobileConfig: DataTableMobileConfig<TData>,
) {
  const value = getFieldValue(row, field);
  const formatter = mobileConfig.valueFormatter?.[field];

  if (formatter) {
    return formatter(value, row);
  }

  return renderValue(value);
}

function toTitleCase(value: string) {
  return value.toLowerCase().replace(/\b\w/g, (char) => char.toUpperCase());
}

function renderTitleValue<TData>(
  row: TData,
  field: keyof TData & string,
  mobileConfig: DataTableMobileConfig<TData>,
) {
  const value = getDisplayValue(row, field, mobileConfig);

  if (typeof value !== "string") return value;

  if (mobileConfig.titleTransform === "capitalize") {
    return toTitleCase(value);
  }

  if (mobileConfig.titleTransform === "uppercase") {
    return value.toUpperCase();
  }

  return value;
}

export function DataTableMobileCards<TData>({
  table,
  features,
  mobileConfig,
  rowActions,
  emptyState,
  loadingState,
  errorState,
  isLoading,
  error,
  onRetry,
  hasActiveFilters,
  hasActiveSearch,
  onRowActivate,
}: DataTableMobileCardsProps<TData>) {
  const rows = table.getRowModel().rows;
  const stateTitle = hasActiveFilters || hasActiveSearch
    ? "No Matching Records"
    : "No Records Available";
  const stateDescription = hasActiveSearch
    ? "No records match your search. Clear the search or try a different keyword."
    : hasActiveFilters
      ? "No records match the selected filters. Clear filters and try again."
      : "Records will appear here when they are available.";

  if (isLoading) {
    return (
      <Box px={4} py={10} textAlign="center" color="gray.500">
        <DataTableEmptyState
          variant="loading"
          title="Loading Records"
          description="Please wait while the table updates."
        >
          {loadingState}
        </DataTableEmptyState>
      </Box>
    );
  }

  if (error) {
    return (
      <Box px={4} py={10} textAlign="center" color="gray.500">
        <DataTableEmptyState
          variant="error"
          title="Unable to Load Records"
          description={
            typeof error === "string" ? error : "Try again or refresh the page."
          }
          actionLabel={onRetry ? "Retry" : undefined}
          onAction={onRetry}
        >
          {errorState}
        </DataTableEmptyState>
      </Box>
    );
  }

  if (rows.length === 0) {
    return (
      <Box px={4} py={10} textAlign="center" color="gray.500">
        <DataTableEmptyState title={stateTitle} description={stateDescription}>
          {emptyState}
        </DataTableEmptyState>
      </Box>
    );
  }

  return (
    <Box display="grid" gap={3} px={3} py={3} bg={BRAND_COLORS.subtleBg}>
      {rows.map((row) => {
        const original = row.original;

        if (mobileConfig.renderMobileCard) {
          return (
            <Box key={row.id}>{mobileConfig.renderMobileCard(original)}</Box>
          );
        }

        const badgeValue = getFieldValue(original, mobileConfig.badgeField);

        const badgeColor =
          mobileConfig.badgeColorMap?.[String(badgeValue)] ??
          (badgeValue === undefined || badgeValue === null
            ? "gray"
            : typeof badgeValue === "number" && badgeValue <= 0
              ? "red"
              : "green");
        const badgeStyle =
          badgeValue === undefined || badgeValue === null
            ? undefined
            : mobileConfig.badgeStyleMap?.[String(badgeValue)];

        const visibleFields =
          mobileConfig.visibleFields?.filter(
            (field) =>
              field !== mobileConfig.primaryField &&
              field !== mobileConfig.secondaryField &&
              field !== mobileConfig.badgeField,
          ) ?? [];

        return (
          <Box
            key={row.id}
            bg="white"
            borderWidth="1px"
            borderColor={
              row.getIsSelected() ? BRAND_COLORS.primaryGreen : "gray.200"
            }
            borderRadius={STANDARD_RADIUS.md}
            overflow="hidden"
            boxShadow={STANDARD_CARD_ELEVATION_TOKENS.default.shadow}
            _hover={{
              boxShadow: STANDARD_CARD_ELEVATION_TOKENS.hoverInteractive.shadow,
            }}
            transition={`box-shadow ${STANDARD_TRANSITIONS.hover}`}
            onClick={() => onRowActivate(row.id, original)}
            role="button"
            tabIndex={0}
            aria-label="Open row details"
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                onRowActivate(row.id, original);
              }
            }}
          >
            <HStack
              align="flex-start"
              justify="space-between"
              gap={2}
              px={3}
              py={3}
            >
              {features.selection && (
                <Checkbox.Root
                  checked={row.getIsSelected()}
                  onClick={(event) => event.stopPropagation()}
                  onKeyDown={(event) => event.stopPropagation()}
                  onCheckedChange={(value: any) =>
                    row.toggleSelected(
                      typeof value === "boolean" ? value : !!value?.checked,
                    )
                  }
                >
                  <Checkbox.HiddenInput aria-label="Select row" />
                  <Checkbox.Control />
                </Checkbox.Root>
              )}

              <Box flex="1" minW={0}>
                <Text
                  fontSize="sm"
                  fontWeight="bold"
                  color="gray.900"
                  lineClamp={2}
                  letterSpacing="0"
                  wordBreak="break-word"
                >
                  {mobileConfig.primaryField
                    ? renderTitleValue(
                        original,
                        mobileConfig.primaryField,
                        mobileConfig,
                      )
                    : "Untitled"}
                </Text>

                {mobileConfig.secondaryField && (
                  <Text
                    fontSize="xs"
                    color="gray.500"
                    mt={0.5}
                    overflow="hidden"
                    textOverflow="ellipsis"
                    whiteSpace="nowrap"
                    minW={0}
                    title={String(
                      getDisplayValue(
                        original,
                        mobileConfig.secondaryField,
                        mobileConfig,
                      ),
                    )}
                  >
                    {getLabel(
                      mobileConfig.secondaryField,
                      mobileConfig.labelMap,
                    )}
                    :{" "}
                    <Text as="span" color="gray.700" fontWeight="500">
                      {getDisplayValue(
                        original,
                        mobileConfig.secondaryField,
                        mobileConfig,
                      )}
                    </Text>
                  </Text>
                )}
              </Box>

              <HStack gap={1} flexShrink={0}>
                {mobileConfig.badgeField && (
                  <Badge
                    size="sm"
                    variant={badgeStyle ? undefined : "surface"}
                    colorPalette={badgeStyle ? undefined : badgeColor}
                    {...badgeStyle}
                  >
                    {getDisplayValue(
                      original,
                      mobileConfig.badgeField,
                      mobileConfig,
                    )}
                  </Badge>
                )}

                {rowActions && rowActions.length > 0 ? (
                  <Box onClick={(event) => event.stopPropagation()}>
                    <DataTableRowActions row={original} actions={rowActions} />
                  </Box>
                ) : features.detailSidebar ? (
                  <IconButton
                    aria-label="Open details"
                    title="Open details"
                    variant="ghost"
                    size="xs"
                    {...STANDARD_ICON_BUTTON_STYLES.sm}
                    flexShrink={0}
                    type="button"
                    onKeyDown={(event) => event.stopPropagation()}
                  >
                    <ChevronRight size={16} />
                  </IconButton>
                ) : null}
              </HStack>
            </HStack>

            {visibleFields.length > 0 && (
              <Box borderTopWidth="1px" borderColor="gray.100" px={3} py={2.5}>
                <VStack align="stretch" gap={2}>
                  {visibleFields.map((field) => (
                    <HStack
                      key={field}
                      justify="space-between"
                      align="flex-start"
                      gap={4}
                    >
                      <Text
                        fontSize="xs"
                        color="gray.500"
                        textTransform="capitalize"
                        minW="110px"
                        whiteSpace="nowrap"
                      >
                        {getLabel(field, mobileConfig.labelMap)}
                      </Text>

                      <Text
                        fontSize="xs"
                        color="gray.900"
                        fontWeight="600"
                        textAlign="right"
                        flex="1"
                        minW={0}
                        overflow="hidden"
                        textOverflow="ellipsis"
                        whiteSpace="nowrap"
                        title={String(
                          getDisplayValue(original, field, mobileConfig),
                        )}
                      >
                        {getDisplayValue(original, field, mobileConfig)}
                      </Text>
                    </HStack>
                  ))}
                </VStack>
              </Box>
            )}

            {features.detailSidebar && (
              <Box
                borderTopWidth="1px"
                borderColor="gray.100"
                px={3}
                py={2.5}
              >
                <Button
                  size="sm"
                  variant="outline"
                  w="full"
                  {...STANDARD_BUTTON_STYLES.md}
                  type="button"
                  onKeyDown={(event) => event.stopPropagation()}
                  onClick={(event) => {
                    event.stopPropagation();
                    onRowActivate(row.id, original);
                  }}
                >
                  <Eye size={16} />
                  View Details
                </Button>
              </Box>
            )}
          </Box>
        );
      })}
    </Box>
  );
}
