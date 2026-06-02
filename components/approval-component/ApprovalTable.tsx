"use client";

import * as React from "react";
import { Box, Checkbox, HStack, Table, Text, VStack } from "@chakra-ui/react";
import type { ColumnConfig } from "./types";
import { ArrowUp, ArrowDown, ChevronsUpDown } from "lucide-react";
import { BRAND_COLORS } from "@/lib/theme/brand-colors";
import { STANDARD_TRANSITIONS } from "@/lib/theme/standard-design-tokens";

interface ApprovalTableProps<T extends Record<string, any>> {
  paginated: T[];
  columns: ColumnConfig<T>[];
  getRowId: (row: T) => string;
  activeRowId: string | null;
  selectedRows: Set<string>;
  allPageSelected: boolean;
  somePageSelected: boolean;
  onToggleAll: () => void;
  onToggleSelection: (id: string) => void;
  onRowClick: (id: string) => void;
  onSort: (key: string) => void;
  sortKey: string | null;
  sortDir: "asc" | "desc";
}

interface ApprovalMobileListProps<T> {
  data: T[];
  columns: ColumnConfig<T>[];
  getRowId: (row: T) => string;
  activeRowId: string | null;
  selectedRows: Set<string>;
  onToggleSelection: (id: string) => void;
  onRowClick: (id: string) => void;
}

export function ApprovalTable<T extends Record<string, any>>({
  paginated,
  columns,
  getRowId,
  activeRowId,
  selectedRows,
  allPageSelected,
  somePageSelected,
  onToggleAll,
  onToggleSelection,
  onRowClick,
  onSort,
  sortKey,
  sortDir,
}: ApprovalTableProps<T>) {
  return (
    <Box overflowX="auto">
      <Table.Root size="sm" variant="line">
        <Table.Header position="sticky" top="0" zIndex="10" bg={BRAND_COLORS.white}>
          <Table.Row>
            <Table.ColumnHeader w="40px" px="4" py="3">
              <Box display="flex" justifyContent="center">
                <Checkbox.Root
                  checked={
                    somePageSelected && !allPageSelected
                      ? "indeterminate"
                      : allPageSelected
                  }
                  onCheckedChange={() => onToggleAll()}
                >
                  <Checkbox.HiddenInput />
                  <Checkbox.Control />
                </Checkbox.Root>
              </Box>
            </Table.ColumnHeader>

            {columns.map((col) => (
              <Table.ColumnHeader
                key={String(col.key)}
                onClick={() => col.sortable && onSort(String(col.key))}
                cursor={col.sortable ? "pointer" : "default"}
                userSelect="none"
                px="4"
                py="3"
                textAlign="left"
                fontSize="xs"
                fontWeight="medium"
                color="fg.muted"
                textTransform="uppercase"
                letterSpacing="wider"
                w={col.width}
              >
                <Box display="inline-flex" alignItems="center" gap={1}>
                  {col.header}

                  {col.sortable && (
                    <>
                      {sortKey === col.key ? (
                        sortDir === "asc" ? (
                          <ArrowUp size={14} />
                        ) : (
                          <ArrowDown size={14} />
                        )
                      ) : (
                        <ChevronsUpDown size={14} opacity={0.4} />
                      )}
                    </>
                  )}
                </Box>
              </Table.ColumnHeader>
            ))}
          </Table.Row>
        </Table.Header>

        <Table.Body>
          {paginated.map((row) => {
            const id = getRowId(row);
            const isActive = activeRowId === id;
            const isSelected = selectedRows.has(id);

            return (
              <Table.Row
                key={id}
                onClick={() => onRowClick(id)}
                cursor="pointer"
                bg={isActive ? BRAND_COLORS.successBg : "bg"}
                _hover={{
                  bg: isActive ? BRAND_COLORS.successBg : BRAND_COLORS.subtleBg,
                }}
                borderLeftWidth="2px"
                borderLeftColor={
                  isActive ? BRAND_COLORS.primaryGreen : "transparent"
                }
                transition={`background-color ${STANDARD_TRANSITIONS.hover}`}
              >
                <Table.Cell w="40px" px="4" py="3">
                  <Box display="flex" justifyContent="center">
                    <Checkbox.Root
                      checked={isSelected}
                      onCheckedChange={() => onToggleSelection(id)}
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Checkbox.HiddenInput />
                      <Checkbox.Control />
                    </Checkbox.Root>
                  </Box>
                </Table.Cell>

                {columns.map((col) => (
                  <Table.Cell key={String(col.key)} px="4" py="3" fontSize="sm">
                    {col.render
                      ? col.render(row[col.key], row)
                      : String(row[col.key] ?? "")}
                  </Table.Cell>
                ))}
              </Table.Row>
            );
          })}
        </Table.Body>
      </Table.Root>
    </Box>
  );
}

export function ApprovalMobileList<T extends Record<string, any>>({
  data,
  columns,
  getRowId,
  activeRowId,
  selectedRows,
  onToggleSelection,
  onRowClick,
}: ApprovalMobileListProps<T>) {
  const visibleColumns = [...columns]
    .sort(
      (a, b) =>
        (a.meta?.responsivePriority ?? 999) -
        (b.meta?.responsivePriority ?? 999),
    )
    .slice(0, 4);
  const [primaryColumn, secondaryColumn, ...detailColumns] = visibleColumns;

  return (
    <Box display="grid" gap={3} p={3} bg={BRAND_COLORS.subtleBg}>
      {data.map((row) => {
        const id = getRowId(row);
        const isActive = activeRowId === id;
        const isSelected = selectedRows.has(id);

        const renderColumnValue = (column?: ColumnConfig<T>) => {
          if (!column) return "-";
          const value = row[column.key];
          return column.render ? column.render(value, row) : String(value ?? "-");
        };

        return (
          <Box
            key={id}
            borderWidth="1px"
            borderColor={isSelected ? BRAND_COLORS.primaryGreen : "gray.200"}
            borderRadius="md"
            bg={isActive ? BRAND_COLORS.successBg : BRAND_COLORS.white}
            p={3}
            onClick={() => onRowClick(id)}
            cursor="pointer"
            transition={`background-color ${STANDARD_TRANSITIONS.hover}`}
            _hover={{ bg: BRAND_COLORS.subtleBg }}
          >
            <HStack align="start" gap={3}>
              <Checkbox.Root
                checked={isSelected}
                onCheckedChange={() => onToggleSelection(id)}
                onClick={(event) => event.stopPropagation()}
              >
                <Checkbox.HiddenInput />
                <Checkbox.Control />
              </Checkbox.Root>

              <Box minW={0} flex="1">
                <Text
                  fontSize="sm"
                  fontWeight="700"
                  color={BRAND_COLORS.neutralText}
                  overflow="hidden"
                  textOverflow="ellipsis"
                  whiteSpace="nowrap"
                >
                  {renderColumnValue(primaryColumn)}
                </Text>

                {secondaryColumn ? (
                  <Text
                    mt={0.5}
                    fontSize="xs"
                    color="gray.600"
                    overflow="hidden"
                    textOverflow="ellipsis"
                    whiteSpace="nowrap"
                  >
                    {renderColumnValue(secondaryColumn)}
                  </Text>
                ) : null}
              </Box>
            </HStack>

            {detailColumns.length > 0 ? (
              <VStack
                align="stretch"
                gap={2}
                mt={3}
                pt={3}
                borderTopWidth="1px"
                borderColor="gray.100"
              >
                {detailColumns.map((column) => (
                  <HStack key={String(column.key)} justify="space-between" gap={3}>
                    <Text
                      fontSize="xs"
                      color="gray.500"
                      whiteSpace="nowrap"
                      flexShrink={0}
                    >
                      {column.header}
                    </Text>
                    <Text
                      fontSize="xs"
                      fontWeight="600"
                      color={BRAND_COLORS.neutralText}
                      textAlign="right"
                      overflow="hidden"
                      textOverflow="ellipsis"
                      whiteSpace="nowrap"
                      minW={0}
                    >
                      {renderColumnValue(column)}
                    </Text>
                  </HStack>
                ))}
              </VStack>
            ) : null}
          </Box>
        );
      })}
    </Box>
  );
}
