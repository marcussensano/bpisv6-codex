"use client";

import * as React from "react";
import {
  Search,
  X,
  ChevronLeft,
  ChevronRight,
  ChevronsUpDown,
  ChevronUp,
  ChevronDown,
  ListFilter,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  flexRender,
  type ColumnDef,
  type SortingState,
  type ColumnFiltersState,
  type FilterFn,
  Row,
} from "@tanstack/react-table";

import {
  Box,
  CloseButton,
  Dialog,
  HStack,
  IconButton,
  Input,
  InputGroup,
  Portal,
  Table,
  Text,
  Button,
  Checkbox,
  VStack,
  Popover,
  Flex,
} from "@chakra-ui/react";
import { DataTableEmptyState } from "@/components/common/reusable-tableV2/components/DataTableEmptyState";
import { BRAND_COLORS } from "@/lib/theme/brand-colors";
import {
  STANDARD_BUTTON_STYLES,
  STANDARD_CARD_ELEVATION_TOKENS,
  STANDARD_ICON_BUTTON_STYLES,
  STANDARD_RADIUS,
  STANDARD_SIZES,
  STANDARD_SPACING,
  STANDARD_TRANSITIONS,
} from "@/lib/theme/standard-design-tokens";

// ---------------------------------------------------------------------------
// Public types
// ---------------------------------------------------------------------------

export interface LookupColumn<T> {
  key: keyof T & string;
  header: string;
  /** Opt-in: render a custom cell. */
  render?: (value: T[keyof T], row: T) => React.ReactNode;
  /** Enable the multi-value filter dropdown for this column. */
  enableColumnFilter?: boolean;
  /** Enable sorting for this column (default: true). */
  enableSorting?: boolean;
}

interface LookupMobileItemConfig<T> {
  avatar?: {
    enabled?: boolean;
    getText?: (item: T) => string;
    getBg?: (item: T) => string;
    getColor?: (item: T) => string;
  };
  primaryText: (item: T) => React.ReactNode;
  secondaryText?: (item: T) => React.ReactNode;
  tertiaryText?: (item: T) => React.ReactNode;
  badge?: {
    getText: (item: T) => React.ReactNode;
    getBg?: (item: T) => string;
    getColor?: (item: T) => string;
  };
  metaText?: (item: T) => React.ReactNode;
}

interface LookupFieldProps<T> {
  label?: string;
  placeholder?: string;
  modalTitle: string;
  columns: LookupColumn<T>[];
  dataSource: T[];
  searchKeys: (keyof T & string)[];
  onSelect: (item: T | null) => void;
  renderDisplay: (item: T) => string;
  value: T | null;
  isLoading?: boolean;
  error?: React.ReactNode;
  onRetry?: () => void;

  /**
   * Standard mobile item layout.
   * Use this for most lookups.
   */
  mobileItemConfig?: LookupMobileItemConfig<T>;

  /**
   * Fully custom mobile row renderer.
   * This overrides mobileItemConfig.
   */
  renderMobileItem?: (item: T) => React.ReactNode;
}

// ---------------------------------------------------------------------------
// Lookup tokens
// ---------------------------------------------------------------------------

const LOOKUP_TOKENS = {
  trigger: {
    height: STANDARD_SIZES.searchInput.height,
    iconSize: STANDARD_SIZES.searchInput.iconSize,
    borderRadius: STANDARD_RADIUS.sm,
    shadow: STANDARD_CARD_ELEVATION_TOKENS.default.shadow,
  },

  dialog: {
    mobilePadding: STANDARD_SPACING.xs,
    desktopPadding: STANDARD_SPACING.md,
    radius: STANDARD_RADIUS.lg,
    shadow: STANDARD_CARD_ELEVATION_TOKENS.modalFloating.shadow,
    mobileHeight: "calc(100dvh - 16px)",
    desktopHeight: "min(82vh, 760px)",
    mobileMaxWidth: "calc(100vw - 16px)",
    desktopMaxWidth: "5xl",
  },

  header: {
    px: { base: STANDARD_SPACING.sm, md: STANDARD_SPACING.md },
    pt: { base: STANDARD_SPACING.sm, md: STANDARD_SPACING.md },
    pb: { base: STANDARD_SPACING.xs, md: STANDARD_SPACING.sm },
  },

  body: {
    px: { base: STANDARD_SPACING.sm, md: STANDARD_SPACING.md },
    pb: { base: STANDARD_SPACING.xs, md: STANDARD_SPACING.sm },
  },

  row: {
    px: { base: STANDARD_SPACING.sm, md: STANDARD_SPACING.md },
    py: { base: STANDARD_SPACING.sm, md: STANDARD_SPACING.sm },
    transition: `background-color ${STANDARD_TRANSITIONS.hover}`,
  },

  table: {
    minWidth: "760px",
    headerHeight: STANDARD_SIZES.table.headerHeight,
    cellMinWidth: "180px",
    cellMaxWidth: "320px",
  },

  footer: {
    px: { base: STANDARD_SPACING.sm, md: STANDARD_SPACING.md },
    py: {
      base: `calc(${STANDARD_SPACING.xs} + env(safe-area-inset-bottom))`,
      md: STANDARD_SPACING.sm,
    },
  },
} as const;

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const springTransition = {
  type: "spring" as const,
  duration: 0.3,
  bounce: 0,
};

/** Multi-value filter: passes when the cell value is in the selected set (or set is empty / ["ALL"]). */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const multiValueFilter: FilterFn<any> = (
  row: Row<any>,
  columnId: string,
  filterValue: string[],
) => {
  if (!filterValue || filterValue.length === 0 || filterValue.includes("ALL"))
    return true;
  return filterValue.includes(String(row.getValue(columnId)));
};
multiValueFilter.autoRemove = (val: string[]) =>
  !val || val.length === 0 || val.includes("ALL");

// ---------------------------------------------------------------------------
// Column-filter dropdown
// ---------------------------------------------------------------------------

interface ColumnFilterDropdownProps {
  columnLabel: string;
  allValues: string[];
  filterValue: string[];
  onChange: (next: string[]) => void;
}

function ColumnFilterDropdown({
  columnLabel,
  allValues,
  filterValue,
  onChange,
}: ColumnFilterDropdownProps) {
  const [open, setOpen] = React.useState(false);
  const [pending, setPending] = React.useState<string[]>(
    filterValue ?? ["ALL"],
  );
  const isActive =
    filterValue && filterValue.length > 0 && !filterValue.includes("ALL");

  const handleOpenChange = (details: { open: boolean }) => {
    if (details.open) {
      // Sync pending state when opening
      setPending(filterValue?.length ? [...filterValue] : ["ALL"]);
    }
    setOpen(details.open);
  };

  const toggle = (val: string) => {
    if (val === "ALL") {
      setPending(["ALL"]);
      return;
    }
    setPending((prev) => {
      const without = prev.filter((v) => v !== "ALL");
      const idx = without.indexOf(val);
      const next =
        idx > -1 ? without.filter((v) => v !== val) : [...without, val];
      return next.length === 0 ? ["ALL"] : next;
    });
  };

  const apply = () => {
    onChange(pending);
    setOpen(false);
  };

  const cancel = () => {
    setPending(filterValue?.length ? [...filterValue] : ["ALL"]);
    setOpen(false);
  };

  return (
    <Popover.Root open={open} onOpenChange={handleOpenChange}>
      <Popover.Trigger asChild>
        <IconButton
          aria-label={
            isActive ? `${columnLabel} filter active` : `Filter ${columnLabel}`
          }
          title={
            isActive ? `${columnLabel} filter active` : `Filter ${columnLabel}`
          }
          size="xs"
          variant={isActive ? "solid" : "ghost"}
          {...STANDARD_ICON_BUTTON_STYLES.sm}
          bg={isActive ? BRAND_COLORS.primaryGreen : undefined}
          color={isActive ? BRAND_COLORS.white : "gray.600"}
          _hover={{
            bg: isActive ? BRAND_COLORS.darkGreen : BRAND_COLORS.successBg,
            color: isActive ? BRAND_COLORS.white : BRAND_COLORS.primaryGreen,
          }}
          boxShadow={
            isActive ? `0 0 0 2px ${BRAND_COLORS.softGreen}` : undefined
          }
          type="button"
          onClick={(e) => e.stopPropagation()}
          onKeyDown={(e) => e.stopPropagation()}
        >
          <ListFilter size={12} />
        </IconButton>
      </Popover.Trigger>

      <Portal>
        <Popover.Positioner>
          <Popover.Content
            w="220px"
            p={0}
            borderRadius={STANDARD_RADIUS.md}
            borderColor={BRAND_COLORS.neutralBorder}
            boxShadow={STANDARD_CARD_ELEVATION_TOKENS.modalFloating.shadow}
            onClick={(e) => e.stopPropagation()}
          >
            <Popover.Body p={0}>
              <VStack align="stretch" gap={0} py={2}>
                {/* ALL option */}
                <HStack
                  px={4}
                  py={2}
                  cursor="pointer"
                  _hover={{ bg: BRAND_COLORS.subtleBg }}
                  onClick={() => toggle("ALL")}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      toggle("ALL");
                    }
                  }}
                >
                  <Checkbox.Root checked={pending.includes("ALL")} size="sm">
                    <Checkbox.HiddenInput
                      aria-label={`Show all ${columnLabel} records`}
                    />
                    <Checkbox.Control />
                  </Checkbox.Root>
                  <Text fontSize="sm">All</Text>
                </HStack>

                {allValues.map((val) => (
                  <HStack
                    key={val}
                    px={4}
                    py={2}
                    cursor="pointer"
                    _hover={{ bg: BRAND_COLORS.subtleBg }}
                    onClick={() => toggle(val)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        toggle(val);
                      }
                    }}
                  >
                    <Checkbox.Root checked={pending.includes(val)} size="sm">
                      <Checkbox.HiddenInput
                        aria-label={`Filter ${columnLabel} by ${val}`}
                      />
                      <Checkbox.Control />
                    </Checkbox.Root>
                    <Text fontSize="sm" textTransform="capitalize">
                      {val.toLowerCase()}
                    </Text>
                  </HStack>
                ))}
              </VStack>

              <HStack
                px={4}
                py={3}
                gap={2}
                borderTopWidth="1px"
                borderColor={BRAND_COLORS.neutralBorder}
              >
                <Button
                  flex={1}
                  size="sm"
                  variant="outline"
                  {...STANDARD_BUTTON_STYLES.md}
                  type="button"
                  onClick={cancel}
                >
                  Cancel
                </Button>
                <Button
                  flex={1}
                  size="sm"
                  {...STANDARD_BUTTON_STYLES.md}
                  bg={BRAND_COLORS.primaryGreen}
                  color={BRAND_COLORS.white}
                  _hover={{ bg: BRAND_COLORS.darkGreen }}
                  type="button"
                  onClick={apply}
                >
                  Apply
                </Button>
              </HStack>
            </Popover.Body>
          </Popover.Content>
        </Popover.Positioner>
      </Portal>
    </Popover.Root>
  );
}

// ---------------------------------------------------------------------------
// Sort icon
// ---------------------------------------------------------------------------

function SortIcon({ direction }: { direction: "asc" | "desc" | false }) {
  if (direction === "asc") return <ChevronUp size={13} />;
  if (direction === "desc") return <ChevronDown size={13} />;
  return <ChevronsUpDown size={13} opacity={0.4} />;
}

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------

function getInitials(value: React.ReactNode) {
  return String(value ?? "")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

function StandardLookupMobileItem<T>({
  item,
  config,
}: {
  item: T;
  config: LookupMobileItemConfig<T>;
}) {
  const primary = config.primaryText(item);
  const avatarText = config.avatar?.getText?.(item) ?? getInitials(primary);

  const showAvatar = config.avatar?.enabled !== false;

  return (
    <HStack w="full" align="center" gap={3}>
      {showAvatar && (
        <Flex
          boxSize="36px"
          borderRadius={STANDARD_RADIUS.full}
          align="center"
          justify="center"
          flexShrink={0}
          bg={config.avatar?.getBg?.(item) ?? BRAND_COLORS.successBg}
          color={config.avatar?.getColor?.(item) ?? BRAND_COLORS.primaryGreen}
          fontSize="xs"
          fontWeight="700"
        >
          {avatarText}
        </Flex>
      )}

      <Box flex="1" minW={0}>
        <Text
          color={BRAND_COLORS.neutralText}
          fontSize="sm"
          fontWeight="700"
          lineHeight="1.2"
          overflow="hidden"
          textOverflow="ellipsis"
          whiteSpace="nowrap"
        >
          {primary}
        </Text>

        {config.secondaryText && (
          <Text
            mt={1}
            color={BRAND_COLORS.grey}
            fontSize="xs"
            lineHeight="1.2"
            overflow="hidden"
            textOverflow="ellipsis"
            whiteSpace="nowrap"
          >
            {config.secondaryText(item)}
          </Text>
        )}

        {config.tertiaryText && (
          <Text
            mt={1}
            color={BRAND_COLORS.grey}
            fontSize="xs"
            lineHeight="1.2"
            overflow="hidden"
            textOverflow="ellipsis"
            whiteSpace="nowrap"
          >
            {config.tertiaryText(item)}
          </Text>
        )}
      </Box>

      {(config.badge || config.metaText) && (
        <Box textAlign="right" flexShrink={0}>
          {config.badge && (
            <Box
              display="inline-flex"
              alignItems="center"
              justifyContent="center"
              px={2}
              py="2px"
              borderRadius={STANDARD_RADIUS.full}
              bg={config.badge.getBg?.(item) ?? BRAND_COLORS.successBg}
              color={config.badge.getColor?.(item) ?? BRAND_COLORS.primaryGreen}
              fontSize="xs"
              fontWeight="700"
              lineHeight="1"
            >
              {config.badge.getText(item)}
            </Box>
          )}

          {config.metaText && (
            <Text
              mt={1}
              color={BRAND_COLORS.neutralText}
              fontSize="xs"
              lineHeight="1.2"
              whiteSpace="nowrap"
            >
              {config.metaText(item)}
            </Text>
          )}
        </Box>
      )}
    </HStack>
  );
}

export function LookupField<T extends object>({
  label,
  placeholder = "Search...",
  modalTitle,
  columns,
  dataSource,
  searchKeys,
  onSelect,
  renderDisplay,
  value,
  isLoading = false,
  error,
  onRetry,
  mobileItemConfig,
  renderMobileItem,
}: LookupFieldProps<T>) {
  const [open, setOpen] = React.useState(false);
  const [searchText, setSearchText] = React.useState("");
  const [modalQuery, setModalQuery] = React.useState("");
  const [page, setPage] = React.useState(1);
  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>(
    [],
  );

  const inputRef = React.useRef<HTMLInputElement>(null);
  const pageSize = 10;

  // Pre-compute unique values per filterable column
  const uniqueColumnValues = React.useMemo(() => {
    const map: Record<string, string[]> = {};
    columns.forEach((col) => {
      if (col.enableColumnFilter) {
        const vals = Array.from(
          new Set(
            dataSource.map((row) =>
              String((row as Record<string, unknown>)[col.key] ?? ""),
            ),
          ),
        )
          .filter((value) => value.trim() !== "")
          .sort();
        map[col.key] = vals;
      }
    });
    return map;
  }, [columns, dataSource]);

  // Build TanStack column defs
  const tanstackColumns = React.useMemo<ColumnDef<T>[]>(() => {
    return columns.map((col) => ({
      id: col.key,
      accessorKey: col.key,
      header: col.header,
      enableSorting: col.enableSorting !== false,
      enableColumnFilter: !!col.enableColumnFilter,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      filterFn: col.enableColumnFilter
        ? (multiValueFilter as FilterFn<any>)
        : undefined,
      cell: ({ row }) =>
        col.render
          ? col.render(row.original[col.key as keyof T], row.original)
          : String(row.original[col.key as keyof T] ?? ""),
    }));
  }, [columns]);

  // Global search filter applied on top of TanStack
  const globallyFiltered = React.useMemo(() => {
    const q = modalQuery.trim().toLowerCase();
    if (!q) return dataSource;
    return dataSource.filter((item) =>
      searchKeys.some((key) =>
        String((item as Record<string, unknown>)[key] ?? "")
          .toLowerCase()
          .includes(q),
      ),
    );
  }, [modalQuery, dataSource, searchKeys]);

  const table = useReactTable({
    data: globallyFiltered,
    columns: tanstackColumns,
    state: { sorting, columnFilters },
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    filterFns: { multiValue: multiValueFilter },
    manualPagination: true,
  });

  const allRows = table.getRowModel().rows;
  const totalPages = Math.max(1, Math.ceil(allRows.length / pageSize));
  const paginatedRows = allRows.slice((page - 1) * pageSize, page * pageSize);
  const startRow = allRows.length === 0 ? 0 : (page - 1) * pageSize + 1;
  const endRow = Math.min(page * pageSize, allRows.length);

  // Reset page when filters / sort / query change
  React.useEffect(() => {
    setPage(1);
  }, [modalQuery, sorting, columnFilters]);
  React.useEffect(() => {
    if (open) setPage(1);
  }, [open]);

  React.useEffect(() => {
    if (open) {
      const timer = setTimeout(() => inputRef.current?.focus(), 50);
      return () => clearTimeout(timer);
    }
  }, [open]);

  const openModal = React.useCallback(() => {
    setModalQuery(searchText.trim());
    setOpen(true);
  }, [searchText]);

  const handleSelect = (item: T) => {
    onSelect(item);
    setSearchText("");
    setModalQuery("");
    setSorting([]);
    setColumnFilters([]);
    setPage(1);
    setOpen(false);
  };

  const handleClearSelection = (e: React.MouseEvent) => {
    e.stopPropagation();
    onSelect(null);
    setSearchText("");
    setModalQuery("");
    setSorting([]);
    setColumnFilters([]);
    setPage(1);
  };

  const triggerValue = value ? renderDisplay(value) : searchText;
  const hasActiveColumnFilters = columnFilters.length > 0;
  const hasActiveSearch = modalQuery.trim().length > 0;
  const isFiltered = hasActiveSearch || hasActiveColumnFilters;
  const emptyTitle = isFiltered
    ? "No Matching Records"
    : "No Records Available";
  const emptyDescription = hasActiveSearch
    ? "No records match your search. Clear the search or try another keyword."
    : hasActiveColumnFilters
      ? "No records match the selected filters. Clear filters and try again."
      : "Records will appear here when they are available.";
  const clearLookupState = React.useCallback(() => {
    setModalQuery("");
    setColumnFilters([]);
    setSorting([]);
    setPage(1);
  }, []);

  const mobileFilterColumn = React.useMemo(() => {
    return columns.find((column) => column.enableColumnFilter);
  }, [columns]);

  const mobileFilterValue = React.useMemo(() => {
    if (!mobileFilterColumn) return ["ALL"];

    const activeFilter = columnFilters.find(
      (filter) => filter.id === mobileFilterColumn.key,
    );

    return (activeFilter?.value as string[]) ?? ["ALL"];
  }, [columnFilters, mobileFilterColumn]);

  const handleMobileFilterChange = React.useCallback(
    (nextValue: string) => {
      if (!mobileFilterColumn) return;

      setColumnFilters((current) => {
        const withoutCurrent = current.filter(
          (filter) => filter.id !== mobileFilterColumn.key,
        );

        if (nextValue === "ALL") {
          return withoutCurrent;
        }

        return [
          ...withoutCurrent,
          {
            id: mobileFilterColumn.key,
            value: [nextValue],
          },
        ];
      });

      setPage(1);
    },
    [mobileFilterColumn],
  );

  return (
    <Box minW="0" w="full">
      {label && (
        <Text
          mb={1.5}
          fontSize="sm"
          fontWeight="medium"
          color={BRAND_COLORS.grey}
        >
          {label}
        </Text>
      )}

      <HStack w="full" gap={0}>
        <InputGroup
          flex="1"
          endElement={
            value || searchText ? (
              <IconButton
                aria-label={`Clear ${label ?? modalTitle} selection`}
                title={`Clear ${label ?? modalTitle} selection`}
                variant="ghost"
                size="sm"
                {...STANDARD_ICON_BUTTON_STYLES.sm}
                type="button"
                onClick={handleClearSelection}
              >
                <X size={14} />
              </IconButton>
            ) : undefined
          }
        >
          <Input
            borderLeftRadius={LOOKUP_TOKENS.trigger.borderRadius}
            borderRightRadius="0"
            value={triggerValue}
            onChange={(e) => {
              if (value) onSelect(null);
              setSearchText(e.target.value);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                openModal();
              }
            }}
            placeholder={placeholder}
            h={LOOKUP_TOKENS.trigger.height}
            borderColor={BRAND_COLORS.neutralBorder}
            boxShadow={LOOKUP_TOKENS.trigger.shadow}
            pr={value || searchText ? "2.5rem" : undefined}
            overflow="hidden"
            textOverflow="ellipsis"
            whiteSpace="nowrap"
            title={triggerValue}
            aria-label={label ?? modalTitle}
            _focusVisible={{
              borderColor: BRAND_COLORS.primaryGreen,
              boxShadow: `0 0 0 1px ${BRAND_COLORS.primaryGreen}`,
            }}
          />
        </InputGroup>

        <IconButton
          aria-label={`Open ${modalTitle}`}
          title={`Open ${modalTitle}`}
          variant="outline"
          size="md"
          {...STANDARD_ICON_BUTTON_STYLES.md}
          type="button"
          onClick={openModal}
          borderRightRadius={LOOKUP_TOKENS.trigger.borderRadius}
          borderLeftRadius="0"
          bg={BRAND_COLORS.primaryGreen}
          _hover={{ bg: BRAND_COLORS.darkGreen }}
          boxShadow={LOOKUP_TOKENS.trigger.shadow}
          color={BRAND_COLORS.white}
        >
          <Search size={Number.parseInt(LOOKUP_TOKENS.trigger.iconSize, 10)} />
        </IconButton>
      </HStack>

      {/* ------------------------------------------------------------------ */}
      {/* Modal                                                               */}
      {/* ------------------------------------------------------------------ */}
      <Dialog.Root
        open={open}
        onOpenChange={(e) => setOpen(e.open)}
        placement="center"
        motionPreset="none"
        size="xl"
      >
        <Portal>
          <AnimatePresence>
            {open && (
              <>
                <Dialog.Backdrop asChild>
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                  />
                </Dialog.Backdrop>

                <Dialog.Positioner asChild>
                  <motion.div
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={springTransition}
                    style={{
                      width: "100%",
                      padding: LOOKUP_TOKENS.dialog.mobilePadding,
                      display: "flex",
                      justifyContent: "center",
                    }}
                  >
                    <Dialog.Content
                      w="full"
                      maxW={{
                        base: LOOKUP_TOKENS.dialog.mobileMaxWidth,
                        md: LOOKUP_TOKENS.dialog.desktopMaxWidth,
                      }}
                      h={{
                        base: LOOKUP_TOKENS.dialog.mobileHeight,
                        md: LOOKUP_TOKENS.dialog.desktopHeight,
                      }}
                      borderRadius={LOOKUP_TOKENS.dialog.radius}
                      boxShadow={LOOKUP_TOKENS.dialog.shadow}
                      display="flex"
                      flexDirection="column"
                      overflow="hidden"
                      bg={BRAND_COLORS.white}
                    >
                      <Dialog.Header
                        px={LOOKUP_TOKENS.header.px}
                        pt={LOOKUP_TOKENS.header.pt}
                        pb={LOOKUP_TOKENS.header.pb}
                        flexShrink={0}
                        borderBottomWidth="0"
                        position="relative"
                      >
                        <Box pr={10}>
                          <Dialog.Title
                            fontSize={{ base: "md", md: "2xl" }}
                            lineHeight="short"
                            fontWeight="700"
                            color={BRAND_COLORS.neutralText}
                          >
                            {modalTitle}
                          </Dialog.Title>

                          <Text
                            mt={0.5}
                            fontSize={{ base: "xs", md: "md" }}
                            color={BRAND_COLORS.grey}
                          >
                            Filter then select a row to continue.
                          </Text>
                        </Box>

                        <Dialog.CloseTrigger asChild>
                          <CloseButton
                            position="absolute"
                            top={{ base: 3, md: 5 }}
                            right={{ base: 3, md: 6 }}
                            aria-label="Close"
                            size="sm"
                            type="button"
                            color={BRAND_COLORS.grey}
                            _hover={{
                              bg: BRAND_COLORS.subtleBg,
                              color: BRAND_COLORS.neutralText,
                            }}
                          />
                        </Dialog.CloseTrigger>
                      </Dialog.Header>

                      <Dialog.Body
                        p={0}
                        display="flex"
                        flex="1"
                        flexDirection="column"
                        minH={0}
                        overflow="hidden"
                      >
                        {/* Search */}
                        <Box
                          px={LOOKUP_TOKENS.body.px}
                          pb={LOOKUP_TOKENS.body.pb}
                          flexShrink={0}
                        >
                          <InputGroup
                            startElement={<Search size={17} />}
                            endElement={
                              modalQuery ? (
                                <IconButton
                                  aria-label="Clear search"
                                  title="Clear search"
                                  variant="ghost"
                                  size="sm"
                                  type="button"
                                  onClick={() => setModalQuery("")}
                                >
                                  <X size={14} />
                                </IconButton>
                              ) : undefined
                            }
                          >
                            <Input
                              ref={inputRef}
                              value={modalQuery}
                              onChange={(e) => setModalQuery(e.target.value)}
                              placeholder={placeholder}
                              aria-label={`Search ${modalTitle}`}
                              h={STANDARD_SIZES.searchInput.height}
                              fontSize={{ base: "sm", md: "md" }}
                              borderRadius={STANDARD_RADIUS.md}
                              borderColor={BRAND_COLORS.neutralBorder}
                              boxShadow="none"
                              pr={modalQuery ? "2.5rem" : undefined}
                              _placeholder={{ color: BRAND_COLORS.grey }}
                              _focusVisible={{
                                borderColor: BRAND_COLORS.primaryGreen,
                                boxShadow: `0 0 0 1px ${BRAND_COLORS.primaryGreen}`,
                              }}
                            />
                          </InputGroup>
                        </Box>

                        {/* Mobile quick filters */}
                        {mobileFilterColumn && (
                          <Box
                            display={{ base: "block", md: "none" }}
                            px={4}
                            pb={3}
                            overflowX="auto"
                            flexShrink={0}
                          >
                            <HStack gap={2} minW="max-content">
                              <Button
                                size="sm"
                                borderRadius="full"
                                bg={
                                  mobileFilterValue.includes("ALL")
                                    ? BRAND_COLORS.primaryGreen
                                    : BRAND_COLORS.white
                                }
                                color={
                                  mobileFilterValue.includes("ALL")
                                    ? BRAND_COLORS.white
                                    : BRAND_COLORS.neutralText
                                }
                                borderWidth="1px"
                                borderColor={
                                  mobileFilterValue.includes("ALL")
                                    ? BRAND_COLORS.primaryGreen
                                    : BRAND_COLORS.neutralBorder
                                }
                                _hover={{
                                  bg: mobileFilterValue.includes("ALL")
                                    ? BRAND_COLORS.darkGreen
                                    : BRAND_COLORS.subtleBg,
                                }}
                                type="button"
                                onClick={() => handleMobileFilterChange("ALL")}
                              >
                                All
                              </Button>

                              {(
                                uniqueColumnValues[mobileFilterColumn.key] ?? []
                              ).map((filterValue) => {
                                const isActive =
                                  mobileFilterValue.includes(filterValue);

                                return (
                                  <Button
                                    key={filterValue}
                                    size="sm"
                                    borderRadius="full"
                                    bg={
                                      isActive
                                        ? BRAND_COLORS.primaryGreen
                                        : BRAND_COLORS.white
                                    }
                                    color={
                                      isActive
                                        ? BRAND_COLORS.white
                                        : BRAND_COLORS.neutralText
                                    }
                                    borderWidth="1px"
                                    borderColor={
                                      isActive
                                        ? BRAND_COLORS.primaryGreen
                                        : BRAND_COLORS.neutralBorder
                                    }
                                    _hover={{
                                      bg: isActive
                                        ? BRAND_COLORS.darkGreen
                                        : BRAND_COLORS.subtleBg,
                                    }}
                                    textTransform="capitalize"
                                    type="button"
                                    onClick={() =>
                                      handleMobileFilterChange(filterValue)
                                    }
                                  >
                                    {filterValue.toLowerCase()}
                                  </Button>
                                );
                              })}
                            </HStack>
                          </Box>
                        )}

                        {/* Mobile card list */}
                        <Box
                          display={{ base: "block", md: "none" }}
                          flex="1"
                          minH={0}
                          overflowY="auto"
                          borderTopWidth="1px"
                          borderBottomWidth="1px"
                          borderColor={BRAND_COLORS.neutralBorder}
                        >
                          {isLoading ? (
                            <DataTableEmptyState
                              variant="loading"
                              title="Loading Records"
                              description="Please wait while the lookup updates."
                            />
                          ) : error ? (
                            <DataTableEmptyState
                              variant="error"
                              title="Unable to Load Records"
                              description={
                                typeof error === "string"
                                  ? error
                                  : "Try again or refresh the page."
                              }
                              actionLabel={onRetry ? "Retry" : undefined}
                              onAction={onRetry}
                            />
                          ) : paginatedRows.length === 0 ? (
                            <DataTableEmptyState
                              title={emptyTitle}
                              description={emptyDescription}
                              actionLabel={
                                isFiltered
                                  ? "Clear Search and Filters"
                                  : undefined
                              }
                              onAction={
                                isFiltered ? clearLookupState : undefined
                              }
                            />
                          ) : (
                            paginatedRows.map((row) => (
                              <Box
                                key={row.id}
                                role="button"
                                tabIndex={0}
                                cursor="pointer"
                                px={LOOKUP_TOKENS.row.px.base}
                                py={LOOKUP_TOKENS.row.py.base}
                                borderBottomWidth="1px"
                                borderColor={BRAND_COLORS.neutralBorder}
                                transition={LOOKUP_TOKENS.row.transition}
                                _hover={{ bg: BRAND_COLORS.subtleBg }}
                                _focusVisible={{
                                  outline: "2px solid",
                                  outlineColor: BRAND_COLORS.primaryGreen,
                                  outlineOffset: "-2px",
                                }}
                                onClick={() => handleSelect(row.original)}
                                onKeyDown={(event) => {
                                  if (
                                    event.key === "Enter" ||
                                    event.key === " "
                                  ) {
                                    event.preventDefault();
                                    handleSelect(row.original);
                                  }
                                }}
                              >
                                {renderMobileItem ? (
                                  renderMobileItem(row.original)
                                ) : mobileItemConfig ? (
                                  <StandardLookupMobileItem
                                    item={row.original}
                                    config={mobileItemConfig}
                                  />
                                ) : (
                                  <VStack align="stretch" gap={1}>
                                    {row.getVisibleCells().map((cell) => (
                                      <Box
                                        key={cell.id}
                                        fontSize="sm"
                                        color={BRAND_COLORS.neutralText}
                                      >
                                        {flexRender(
                                          cell.column.columnDef.cell,
                                          cell.getContext(),
                                        )}
                                      </Box>
                                    ))}
                                  </VStack>
                                )}
                              </Box>
                            ))
                          )}
                        </Box>

                        {/* Desktop table */}
                        <Box
                          display={{ base: "none", md: "block" }}
                          flex="1"
                          minH={0}
                          overflow="auto"
                          borderTopWidth="0"
                          borderBottomWidth="1px"
                          borderColor={BRAND_COLORS.neutralBorder}
                        >
                          <Box minW={LOOKUP_TOKENS.table.minWidth}>
                            <Table.Root size="sm" w="full">
                              <Table.Header
                                position="sticky"
                                top={0}
                                zIndex={2}
                                h={LOOKUP_TOKENS.table.headerHeight}
                              >
                                {table.getHeaderGroups().map((hg) => (
                                  <Table.Row
                                    key={hg.id}
                                    bg={BRAND_COLORS.white}
                                    borderBottomWidth="1px"
                                    borderColor={BRAND_COLORS.neutralBorder}
                                  >
                                    {hg.headers.map((header) => {
                                      const col = columns.find(
                                        (c) => c.key === header.id,
                                      );
                                      const canSort =
                                        header.column.getCanSort();
                                      const sortDir =
                                        header.column.getIsSorted();
                                      const filterVal =
                                        (header.column.getFilterValue() as string[]) ?? [
                                          "ALL",
                                        ];

                                      return (
                                        <Table.ColumnHeader
                                          key={header.id}
                                          px={{ base: 4, md: 8 }}
                                          py={3}
                                          textAlign="left"
                                          fontSize="xs"
                                          fontWeight="700"
                                          color={BRAND_COLORS.grey}
                                          textTransform="uppercase"
                                          letterSpacing="0.12em"
                                          whiteSpace="nowrap"
                                          bg={BRAND_COLORS.white}
                                          h="48px"
                                        >
                                          <HStack gap={1.5} align="center">
                                            <HStack
                                              gap={1}
                                              cursor={
                                                canSort ? "pointer" : "default"
                                              }
                                              userSelect="none"
                                              onClick={
                                                canSort
                                                  ? header.column.getToggleSortingHandler()
                                                  : undefined
                                              }
                                              role={
                                                canSort ? "button" : undefined
                                              }
                                              tabIndex={canSort ? 0 : undefined}
                                            >
                                              <Text as="span">
                                                {flexRender(
                                                  header.column.columnDef
                                                    .header,
                                                  header.getContext(),
                                                )}
                                              </Text>

                                              {canSort && (
                                                <SortIcon direction={sortDir} />
                                              )}
                                            </HStack>

                                            {col?.enableColumnFilter && (
                                              <ColumnFilterDropdown
                                                columnLabel={col.header}
                                                allValues={
                                                  uniqueColumnValues[
                                                    header.id
                                                  ] ?? []
                                                }
                                                filterValue={filterVal}
                                                onChange={(next) =>
                                                  header.column.setFilterValue(
                                                    next,
                                                  )
                                                }
                                              />
                                            )}
                                          </HStack>
                                        </Table.ColumnHeader>
                                      );
                                    })}
                                  </Table.Row>
                                ))}
                              </Table.Header>

                              <Table.Body>
                                {isLoading ? (
                                  <Table.Row>
                                    <Table.Cell
                                      colSpan={columns.length}
                                      p={0}
                                      textAlign="center"
                                    >
                                      <DataTableEmptyState
                                        variant="loading"
                                        title="Loading Records"
                                        description="Please wait while the lookup updates."
                                      />
                                    </Table.Cell>
                                  </Table.Row>
                                ) : error ? (
                                  <Table.Row>
                                    <Table.Cell
                                      colSpan={columns.length}
                                      p={0}
                                      textAlign="center"
                                    >
                                      <DataTableEmptyState
                                        variant="error"
                                        title="Unable to Load Records"
                                        description={
                                          typeof error === "string"
                                            ? error
                                            : "Try again or refresh the page."
                                        }
                                        actionLabel={
                                          onRetry ? "Retry" : undefined
                                        }
                                        onAction={onRetry}
                                      />
                                    </Table.Cell>
                                  </Table.Row>
                                ) : paginatedRows.length === 0 ? (
                                  <Table.Row>
                                    <Table.Cell
                                      colSpan={columns.length}
                                      p={0}
                                      textAlign="center"
                                    >
                                      <DataTableEmptyState
                                        title={emptyTitle}
                                        description={emptyDescription}
                                        actionLabel={
                                          isFiltered
                                            ? "Clear Search and Filters"
                                            : undefined
                                        }
                                        onAction={
                                          isFiltered
                                            ? clearLookupState
                                            : undefined
                                        }
                                      />
                                    </Table.Cell>
                                  </Table.Row>
                                ) : (
                                  paginatedRows.map((row) => (
                                    <Table.Row
                                      key={row.id}
                                      cursor="pointer"
                                      transition={`background-color ${STANDARD_TRANSITIONS.hover}`}
                                      _hover={{ bg: BRAND_COLORS.subtleBg }}
                                      borderBottomWidth="1px"
                                      borderColor={BRAND_COLORS.neutralBorder}
                                      onClick={() => handleSelect(row.original)}
                                      role="button"
                                      tabIndex={0}
                                      aria-label="Select lookup record"
                                      onKeyDown={(event) => {
                                        if (
                                          event.key === "Enter" ||
                                          event.key === " "
                                        ) {
                                          event.preventDefault();
                                          handleSelect(row.original);
                                        }
                                      }}
                                    >
                                      {row.getVisibleCells().map((cell) => (
                                        <Table.Cell
                                          key={cell.id}
                                          px={LOOKUP_TOKENS.row.px}
                                          py={LOOKUP_TOKENS.row.py}
                                          textAlign="left"
                                          fontSize={{ base: "sm", md: "md" }}
                                          lineHeight="tall"
                                          color={BRAND_COLORS.neutralText}
                                          whiteSpace="normal"
                                          minW={
                                            LOOKUP_TOKENS.table.cellMinWidth
                                          }
                                          maxW={
                                            LOOKUP_TOKENS.table.cellMaxWidth
                                          }
                                          overflow="hidden"
                                          textOverflow="ellipsis"
                                          verticalAlign="top"
                                        >
                                          {flexRender(
                                            cell.column.columnDef.cell,
                                            cell.getContext(),
                                          )}
                                        </Table.Cell>
                                      ))}
                                    </Table.Row>
                                  ))
                                )}
                              </Table.Body>
                            </Table.Root>
                          </Box>
                        </Box>

                        {/* Footer pagination */}
                        <HStack
                          justify="space-between"
                          align="center"
                          flexShrink={0}
                          bg={BRAND_COLORS.white}
                          px={LOOKUP_TOKENS.footer.px}
                          py={LOOKUP_TOKENS.footer.py}
                          gap={2}
                          borderTopWidth="1px"
                          borderColor={BRAND_COLORS.neutralBorder}
                        >
                          <Text
                            fontSize={{ base: "xs", md: "md" }}
                            color={BRAND_COLORS.grey}
                            whiteSpace="nowrap"
                          >
                            {startRow}-{endRow} of {allRows.length} records
                          </Text>

                          <HStack gap={{ base: 2, md: 4 }}>
                            <IconButton
                              aria-label="Previous page"
                              title="Previous page"
                              size="sm"
                              variant="outline"
                              type="button"
                              borderRadius={STANDARD_RADIUS.md}
                              onClick={() => setPage((p) => Math.max(1, p - 1))}
                              disabled={page === 1}
                            >
                              <ChevronLeft size={16} />
                            </IconButton>

                            <Text
                              fontSize={{ base: "xs", md: "md" }}
                              color={BRAND_COLORS.neutralText}
                              whiteSpace="nowrap"
                              minW={{ base: "40px", md: "48px" }}
                              textAlign="center"
                            >
                              {page} / {totalPages}
                            </Text>

                            <IconButton
                              aria-label="Next page"
                              title="Next page"
                              size="sm"
                              variant="outline"
                              type="button"
                              borderRadius={STANDARD_RADIUS.md}
                              onClick={() =>
                                setPage((p) => Math.min(totalPages, p + 1))
                              }
                              disabled={page === totalPages}
                            >
                              <ChevronRight size={16} />
                            </IconButton>
                          </HStack>
                        </HStack>
                      </Dialog.Body>
                    </Dialog.Content>
                  </motion.div>
                </Dialog.Positioner>
              </>
            )}
          </AnimatePresence>
        </Portal>
      </Dialog.Root>
    </Box>
  );
}
