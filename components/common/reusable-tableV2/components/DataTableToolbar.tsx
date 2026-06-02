"use client";

import * as React from "react";
import type { Table as TanStackTable } from "@tanstack/react-table";
import {
  Box,
  Button,
  Flex,
  Grid,
  HStack,
  IconButton,
  Input,
  Menu,
  Portal,
  Text,
} from "@chakra-ui/react";
import { Checkbox } from "@chakra-ui/react";
import { Columns3, Search, X } from "lucide-react";
import { H4 } from "st-peter-ui";
import { DataTableFeatures, HeaderButton } from "../types";
import { BRAND_COLORS } from "@/lib/theme/brand-colors";
import {
  STANDARD_BUTTON_STYLES,
  STANDARD_ICON_BUTTON_STYLES,
  STANDARD_RADIUS,
  STANDARD_SIZES,
  STANDARD_SPACING,
} from "@/lib/theme/standard-design-tokens";

type DataTableToolbarProps<TData> = {
  table: TanStackTable<TData>;

  title?: React.ReactNode;
  description?: React.ReactNode;
  headerContent?: React.ReactNode;

  features: Required<DataTableFeatures>;

  globalFilter: string;
  setGlobalFilter: (value: string) => void;

  headerButton?: HeaderButton;
  headerActions?: React.ReactNode;
};

export function DataTableToolbar<TData>({
  table,
  title,
  description,
  headerContent,
  features,
  globalFilter,
  setGlobalFilter,
  headerButton,
  headerActions,
}: DataTableToolbarProps<TData>) {
  const hasToolbarActions =
    features.search ||
    features.columnToggle ||
    !!headerButton ||
    !!headerActions;
  const totalRows = table.getCoreRowModel().rows.length;
  const visibleRows =
    features.search || features.filtering
      ? table.getFilteredRowModel().rows.length
      : totalRows;

  return (
    <Box
      p={{
        base: STANDARD_SIZES.card.mobilePadding,
        md: STANDARD_SIZES.card.desktopPadding,
      }}
      borderBottomWidth="1px"
      borderColor={BRAND_COLORS.neutralBorder}
      bg={BRAND_COLORS.white}
    >
      <Grid
        templateColumns={{
          base: "1fr",
          lg: headerContent
            ? headerActions
              ? "minmax(280px, 340px) minmax(0, 1fr)"
              : hasToolbarActions
                ? "minmax(280px, 1fr) minmax(0, auto)"
                : "minmax(280px, 1fr)"
            : headerButton
              ? "minmax(220px, 1fr) minmax(0, auto)"
              : hasToolbarActions
                ? "minmax(220px, 1fr) minmax(0, auto)"
                : "1fr",
        }}
        alignItems="center"
        gap={STANDARD_SPACING.sm}
      >
        <Box minW={0} w="full">
          {title || description ? (
            <>
              {title && (typeof title === "string" ? <H4>{title}</H4> : title)}

              {description &&
                (typeof description === "string" ? (
                  <Text fontSize="sm" color="gray.600" mt={0.5}>
                    {description}
                  </Text>
                ) : (
                  description
                ))}

              {!description && (features.search || features.filtering) && (
                <Text fontSize="xs" color="gray.500" mt={0.5}>
                  {visibleRows === totalRows
                    ? `${totalRows} records`
                    : `${visibleRows} of ${totalRows} records shown`}
                </Text>
              )}

              {headerContent && <Box mt={3}>{headerContent}</Box>}
            </>
          ) : (
            headerContent
          )}
        </Box>

        <Flex
          gap={2}
          wrap="nowrap"
          align={{ base: "stretch", md: "center" }}
          justify={{ base: "stretch", lg: "flex-end" }}
          direction={{ base: "column", md: "row" }}
          w="full"
          minW={0}
        >
          {features.search && (
            <Box
              position="relative"
              flex={{ base: "none", md: "1 1 240px" }}
              minW={{
                base: "full",
                md: STANDARD_SIZES.searchInput.desktopMinWidth,
              }}
              maxW={{
                base: "full",
                md: STANDARD_SIZES.searchInput.desktopMaxWidth,
              }}
              w="full"
            >
              <Box
                position="absolute"
                left="10px"
                top="50%"
                transform="translateY(-50%)"
                pointerEvents="none"
                color="gray.500"
                display="flex"
                alignItems="center"
                zIndex={1}
              >
                <Search size={16} />
              </Box>

              <Input
                aria-label="Search records"
                placeholder="Search records..."
                value={globalFilter}
                onChange={(e) => setGlobalFilter(e.target.value)}
                ps="34px"
                pe="34px"
                h={STANDARD_SIZES.searchInput.height}
                w="full"
                fontSize="sm"
                bg={BRAND_COLORS.white}
                borderColor={BRAND_COLORS.neutralBorder}
                borderRadius={STANDARD_RADIUS.md}
                _focusVisible={{
                  borderColor: BRAND_COLORS.primaryGreen,
                  boxShadow: `0 0 0 1px ${BRAND_COLORS.primaryGreen}`,
                }}
              />

              {globalFilter && (
                <IconButton
                  aria-label="Clear search"
                  title="Clear search"
                  variant="ghost"
                  size="xs"
                  {...STANDARD_ICON_BUTTON_STYLES.sm}
                  position="absolute"
                  right="6px"
                  top="50%"
                  transform="translateY(-50%)"
                  type="button"
                  onClick={() => setGlobalFilter("")}
                >
                  <X size={14} />
                </IconButton>
              )}
            </Box>
          )}

          {features.columnToggle && (
            <Menu.Root>
              <Menu.Trigger asChild>
                <Button
                  aria-label="Choose visible table columns"
                  title="Choose visible table columns"
                  variant="outline"
                  size="sm"
                  {...STANDARD_BUTTON_STYLES.md}
                  flexShrink={0}
                  display={{ base: "none", md: "inline-flex" }}
                  color={BRAND_COLORS.primaryGreen}
                  type="button"
                  _open={{
                    bg: BRAND_COLORS.primaryGreen,
                    color: "white",
                    borderColor: BRAND_COLORS.primaryGreen,
                  }}
                  _hover={{
                    bg: BRAND_COLORS.primaryGreen,
                    color: "white",
                    borderColor: BRAND_COLORS.primaryGreen,
                  }}
                >
                  <Columns3 size={16} style={{ marginRight: 6 }} />
                  Columns
                </Button>
              </Menu.Trigger>

              <Portal>
                <Menu.Positioner>
                  <Menu.Content minW="208px" zIndex="popover">
                    {table
                      .getAllColumns()
                      .filter((column) => column.getCanHide())
                      .map((column) => (
                        <Menu.Item
                          key={column.id}
                          value={column.id}
                          closeOnSelect={false}
                          onClick={() =>
                            column.toggleVisibility(!column.getIsVisible())
                          }
                        >
                          <HStack justify="space-between" w="full">
                            <Text textTransform="capitalize" fontSize="sm">
                              {column.id
                                .replace(/([A-Z])/g, " $1")
                                .replace(/_/g, " ")}
                            </Text>

                            <Checkbox.Root checked={column.getIsVisible()}>
                              <Checkbox.HiddenInput
                                aria-label={`Toggle ${column.id
                                  .replace(/([A-Z])/g, " $1")
                                  .replace(/_/g, " ")} column`}
                              />
                              <Checkbox.Control />
                            </Checkbox.Root>
                          </HStack>
                        </Menu.Item>
                      ))}
                  </Menu.Content>
                </Menu.Positioner>
              </Portal>
            </Menu.Root>
          )}

          {headerButton && (
            <Button
              variant="solid"
              size="sm"
              {...STANDARD_BUTTON_STYLES.md}
              flexShrink={0}
              w={{ base: "full", md: "auto" }}
              onClick={headerButton.onClick}
              type="button"
            >
              {headerButton.icon && (
                <headerButton.icon size={16} style={{ marginRight: 6 }} />
              )}
              {headerButton.label}
            </Button>
          )}

          {headerActions && (
            <Box
              flexShrink={0}
              w={{ base: "full", md: "150px" }}
              minW={{ md: "150px" }}
            >
              {headerActions}
            </Box>
          )}
        </Flex>
      </Grid>
    </Box>
  );
}
