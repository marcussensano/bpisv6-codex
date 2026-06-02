"use client";

import * as React from "react";
import type { Table as TanStackTable } from "@tanstack/react-table";
import { flexRender } from "@tanstack/react-table";
import { Box, HStack, Table } from "@chakra-ui/react";
import { Checkbox } from "@chakra-ui/react";
import { ChevronDown, ChevronUp, ChevronsUpDown } from "lucide-react";

import type { DataTableFeatures, TableSize } from "../types";
import { SIZE_STYLES } from "../types";
import { ColumnFilterPopover } from "./ColumnFilterPopover";
import { BRAND_COLORS } from "@/lib/theme/brand-colors";
import { STANDARD_SIZES } from "@/lib/theme/standard-design-tokens";

type DataTableHeaderProps<TData> = {
  table: TanStackTable<TData>;
  data: TData[];
  features: Required<DataTableFeatures>;
  size: TableSize;
  actionsColumnId: string;
  actionsColumnWidth: string;
};

const stickyRightHeaderStyles = {
  position: "sticky" as const,
  right: "-1px",
  zIndex: 3,
  bg: BRAND_COLORS.subtleBg,
  borderLeftWidth: "1px",
  borderLeftColor: BRAND_COLORS.neutralBorder,
};

function formatColumnLabel(value: string) {
  return value
    .replace(/([A-Z])/g, " $1")
    .replace(/_/g, " ")
    .trim()
    .replace(/\w\S*/g, (text) => {
      const upperWords = ["ID", "NO", "OR", "SI", "LPA", "DRS"];

      return upperWords.includes(text.toUpperCase())
        ? text.toUpperCase()
        : text.charAt(0).toUpperCase() + text.slice(1);
    });
}

export function DataTableHeader<TData>({
  table,
  data,
  features,
  size,
  actionsColumnId,
  actionsColumnWidth,
}: DataTableHeaderProps<TData>) {
  const s = SIZE_STYLES[size];

  return (
    <Table.Header>
      {table.getHeaderGroups().map((headerGroup) => (
        <Table.Row
          key={headerGroup.id}
          bg={BRAND_COLORS.subtleBg}
          borderBottomWidth="1px"
          borderColor={BRAND_COLORS.neutralBorder}
        >
          {features.draggable && (
            <Table.ColumnHeader px={s.headerPx} w="32px" minW="32px" />
          )}

          {features.selection && (
            <Table.ColumnHeader px={s.headerPx} w="40px" minW="40px">
              <Checkbox.Root
                checked={
                  table.getIsAllRowsSelected()
                    ? true
                    : table.getIsSomeRowsSelected()
                      ? ("indeterminate" as const)
                      : false
                }
                onCheckedChange={(value: any) =>
                  table.toggleAllRowsSelected(
                    typeof value === "boolean" ? value : !!value?.checked,
                  )
                }
              >
                <Checkbox.HiddenInput aria-label="Select all rows" />
                <Checkbox.Control />
              </Checkbox.Root>
            </Table.ColumnHeader>
          )}

          {headerGroup.headers.map((header) => {
            const isActionsColumn = header.column.id === actionsColumnId;
            const columnMeta = header.column.columnDef.meta as
              | { numeric?: boolean; width?: string; minWidth?: string }
              | undefined;
            const isNumericColumn = !!columnMeta?.numeric;
            const sortDirection = header.column.getIsSorted();
            const columnLabel = formatColumnLabel(header.column.id);

            return (
              <Table.ColumnHeader
                key={header.id}
                px={s.headerPx}
                textAlign={isNumericColumn ? "right" : "left"}
                fontSize="xs"
                textTransform="uppercase"
                letterSpacing="wider"
                color="gray.600"
                fontWeight="700"
                cursor={header.column.getCanSort() ? "pointer" : "default"}
                userSelect={header.column.getCanSort() ? "none" : "auto"}
                onClick={header.column.getToggleSortingHandler()}
                onKeyDown={(event) => {
                  if (
                    header.column.getCanSort() &&
                    (event.key === "Enter" || event.key === " ")
                  ) {
                    event.preventDefault();
                    header.column.toggleSorting(sortDirection === "asc");
                  }
                }}
                tabIndex={header.column.getCanSort() ? 0 : undefined}
                aria-sort={
                  sortDirection === "asc"
                    ? "ascending"
                    : sortDirection === "desc"
                      ? "descending"
                      : undefined
                }
                aria-label={
                  header.column.getCanSort()
                    ? `Sort by ${columnLabel}`
                    : undefined
                }
                title={
                  header.column.getCanSort()
                    ? `Sort by ${columnLabel}`
                    : undefined
                }
                _hover={
                  header.column.getCanSort()
                    ? { color: BRAND_COLORS.neutralText }
                    : undefined
                }
                whiteSpace="nowrap"
                h={STANDARD_SIZES.table.headerHeight}
                w={isActionsColumn ? actionsColumnWidth : undefined}
                width={isActionsColumn ? actionsColumnWidth : columnMeta?.width}
                minW={
                  isActionsColumn ? actionsColumnWidth : columnMeta?.minWidth
                }
                maxW={isActionsColumn ? actionsColumnWidth : undefined}
                {...(isActionsColumn ? stickyRightHeaderStyles : {})}
              >
                <HStack
                  gap={1}
                  minW={0}
                  justify={
                    isActionsColumn
                      ? "center"
                      : isNumericColumn
                        ? "flex-end"
                        : "flex-start"
                  }
                >
                  <Box minW={0} overflow="hidden">
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                          header.column.columnDef.header,
                          header.getContext(),
                        )}
                  </Box>

                  {header.column.getCanSort() && (
                    <Box flexShrink={0}>
                      {sortDirection === "asc" ? (
                        <ChevronUp size={14} />
                      ) : sortDirection === "desc" ? (
                        <ChevronDown size={14} />
                      ) : (
                        <ChevronsUpDown size={14} opacity={0.4} />
                      )}
                    </Box>
                  )}

                  {features.filtering &&
                    header.column.getCanFilter() &&
                    header.column.id !== actionsColumnId && (
                      <Box flexShrink={0}>
                        <ColumnFilterPopover
                          column={header.column}
                          data={data}
                        />
                      </Box>
                    )}
                </HStack>
              </Table.ColumnHeader>
            );
          })}
        </Table.Row>
      ))}
    </Table.Header>
  );
}
