import { useState, useMemo, type ReactNode } from "react";
import {
  Box,
  Input,
  IconButton,
  HStack,
  Table,
  Dialog,
  Portal,
  Text,
  Group,
  NativeSelect,
} from "@chakra-ui/react";
import { FaSearch, FaTimes } from "react-icons/fa";

import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from "lucide-react";
import { DataTableEmptyState } from "@/components/common/reusable-tableV2/components/DataTableEmptyState";
import { BRAND_COLORS } from "@/lib/theme/brand-colors";
import {
  STANDARD_CARD_ELEVATION_TOKENS,
  STANDARD_ICON_BUTTON_STYLES,
  STANDARD_RADIUS,
  STANDARD_SIZES,
  STANDARD_TRANSITIONS,
} from "@/lib/theme/standard-design-tokens";

export type Header = { label: string; field: string };

type Props<T> = {
  data: T[];
  headers: Header[];
  placeholder?: string;
  modalTitle?: string;
  displayField?: keyof T;
  getInputValue?: (item: T) => string;
  onSelect?: (item: T) => void;
  pageSizeOptions?: number[];
  isLoading?: boolean;
  error?: ReactNode;
  onRetry?: () => void;
};

const LookUp = <T extends Record<string, any>>({
  data = [],
  headers,
  placeholder = "Search...",
  modalTitle,
  displayField,
  getInputValue,
  onSelect,
  pageSizeOptions = [10, 20, 50, 100],
  isLoading = false,
  error,
  onRetry,
}: Props<T>) => {
  const [selected, setSelected] = useState<T | null>(null);
  const [inputValue, setInputValue] = useState("");
  const [modalSearch, setModalSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(pageSizeOptions[0]);
  const [highlightIndex, setHighlightIndex] = useState(0);

  // ================= FILTER =================
  const filteredData = useMemo(() => {
    const query = modalSearch.toLowerCase();
    if (!query) return data;

    return data.filter((item) =>
      headers.some((h) => String(item[h.field]).toLowerCase().includes(query)),
    );
  }, [modalSearch, data, headers]);

  const totalPages = Math.max(1, Math.ceil(filteredData.length / pageSize));

  const paginatedData = filteredData.slice(
    (page - 1) * pageSize,
    page * pageSize,
  );
  const startRow =
    filteredData.length === 0 ? 0 : (page - 1) * pageSize + 1;
  const endRow = Math.min(page * pageSize, filteredData.length);
  const hasSearch = modalSearch.trim().length > 0;
  const emptyTitle = hasSearch ? "No Matching Records" : "No Records Available";
  const emptyDescription = hasSearch
    ? "No records match your search. Clear the search or try another keyword."
    : "Records will appear here when they are available.";

  // ================= SELECT =================
  const handleSelect = (item: T) => {
    setSelected(item);

    if (getInputValue) setInputValue(getInputValue(item));
    else if (displayField) setInputValue(String(item[displayField] ?? ""));
    else setInputValue(headers.map((h) => item[h.field]).join(" - "));

    setOpen(false);
    setPage(1);
    onSelect?.(item);
  };

  // ================= OPEN =================
  const handleOpenModal = () => {
    setModalSearch(inputValue);
    setOpen(true);
    setPage(1);
    setPageSize(pageSizeOptions[0]);
    setHighlightIndex(0);
  };

  // ================= PAGINATION =================
  const goFirst = () => setPage(1);
  const goLast = () => setPage(totalPages);
  const goPrev = () => setPage((p) => Math.max(p - 1, 1));
  const goNext = () => setPage((p) => Math.min(p + 1, totalPages));

  const handlePageSizeChange = (value: number) => {
    setPageSize(value);
    setPage(1);
  };

  const clearLookupSearch = () => {
    setModalSearch("");
    setPage(1);
    setHighlightIndex(0);
  };

  return (
    <Box w="100%">
      {/* ================= INPUT ================= */}
      <Group attached w="100%" mb={3}>
        <Input
          placeholder={placeholder}
          aria-label={modalTitle || placeholder}
          value={inputValue}
          onChange={(e) => {
            setInputValue(e.target.value);
            setSelected(null);
          }}
          focusRing="none"
          _focusVisible={{
            borderColor: BRAND_COLORS.primaryGreen,
            boxShadow: `0 0 0 1px ${BRAND_COLORS.primaryGreen}`,
          }}
          h={STANDARD_SIZES.searchInput.height}
          borderColor={BRAND_COLORS.neutralBorder}
          boxShadow={STANDARD_CARD_ELEVATION_TOKENS.default.shadow}
          overflow="hidden"
          textOverflow="ellipsis"
          whiteSpace="nowrap"
          title={inputValue}
        />

        <IconButton
          aria-label={`Open ${modalTitle || "lookup"}`}
          title={`Open ${modalTitle || "lookup"}`}
          onClick={handleOpenModal}
          {...STANDARD_ICON_BUTTON_STYLES.md}
          type="button"
          bg={BRAND_COLORS.primaryGreen}
          color={BRAND_COLORS.white}
          _hover={{ bg: BRAND_COLORS.darkGreen }}
          _focusVisible={{
            outline: "none",
            boxShadow: "none",
          }}
          h={STANDARD_SIZES.searchInput.height}
        >
          <FaSearch />
        </IconButton>
      </Group>

      {/* ================= MODAL ================= */}
      <Dialog.Root open={open} onOpenChange={(e) => setOpen(e.open)}>
        <Portal>
          <Dialog.Backdrop />

          <Dialog.Positioner>
            <Dialog.Content
              w={{ base: "95vw", md: "90vw", lg: "900px" }}
              maxW="900px"
              maxH={{ base: "calc(100dvh - 24px)", md: "80vh" }}
              borderRadius={STANDARD_RADIUS.lg}
              boxShadow={STANDARD_CARD_ELEVATION_TOKENS.modalFloating.shadow}
              display="flex"
              flexDirection="column"
              overflow="hidden"
              outline="none"
              tabIndex={0}
              _focusVisible={{
                outline: "none",
                boxShadow: "none",
              }}
              onKeyDown={(e) => {
                const maxIndex = paginatedData.length - 1;

                if (e.key === "ArrowDown") {
                  e.preventDefault();
                  setHighlightIndex((p) => Math.min(p + 1, maxIndex));
                }

                if (e.key === "ArrowUp") {
                  e.preventDefault();
                  setHighlightIndex((p) => Math.max(p - 1, 0));
                }

                if (e.key === "Enter") {
                  e.preventDefault();
                  const item = paginatedData[highlightIndex];
                  if (item) handleSelect(item);
                }

                if (e.key === "Escape") {
                  e.preventDefault();
                  setOpen(false);
                }
              }}
            >
              <Dialog.Header
                borderBottomWidth="1px"
                borderColor={BRAND_COLORS.neutralBorder}
                flexShrink={0}
              >
                <HStack justify="space-between" w="100%">
                  <Box>
                    <Dialog.Title
                      fontWeight="semibold"
                      color={BRAND_COLORS.primaryGreen}
                    >
                      {modalTitle || "Select Item"}
                    </Dialog.Title>
                    <Text fontSize="sm" color="gray.500" mt={1}>
                      Search, review the results, then select a row to continue.
                    </Text>
                  </Box>

                  <IconButton
                    aria-label="Close"
                    title="Close"
                    size="sm"
                    onClick={() => setOpen(false)}
                    variant="ghost"
                    {...STANDARD_ICON_BUTTON_STYLES.sm}
                    type="button"
                    bg="transparent"
                    border="none"
                    color={BRAND_COLORS.primaryGreen}
                    _hover={{
                      bg: "transparent",
                      color: BRAND_COLORS.darkGreen,
                    }}
                    _active={{ bg: "transparent" }}
                    _focusVisible={{
                      outline: "none",
                      boxShadow: "none",
                    }}
                  >
                    <FaTimes size={18} />
                  </IconButton>
                </HStack>
              </Dialog.Header>

              <Dialog.Body
                display="flex"
                flex="1"
                flexDirection="column"
                minH={0}
                overflow="hidden"
              >
                {/* SEARCH */}
                <Box mb={3} flexShrink={0}>
                  <Input
                    placeholder="Search here..."
                    aria-label={`Search ${modalTitle || "records"}`}
                    value={modalSearch}
                    onChange={(e) => {
                      setModalSearch(e.target.value);
                      setPage(1);
                      setHighlightIndex(0);
                    }}
                    focusRing="none"
                    h={STANDARD_SIZES.searchInput.height}
                    borderColor={BRAND_COLORS.neutralBorder}
                    _focusVisible={{
                      boxShadow: `0 0 0 1px ${BRAND_COLORS.primaryGreen}`,
                      borderColor: BRAND_COLORS.primaryGreen,
                    }}
                  />
                </Box>

                <HStack
                  justify="space-between"
                  align="center"
                  mb={3}
                  gap={3}
                  flexWrap="wrap"
                  flexShrink={0}
                >
                  <Text fontSize="sm" color="gray.600">
                    Showing{" "}
                    <Text as="span" fontWeight="700" color={BRAND_COLORS.neutralText}>
                      {startRow}
                    </Text>
                    -
                    <Text as="span" fontWeight="700" color={BRAND_COLORS.neutralText}>
                      {endRow}
                    </Text>{" "}
                    of{" "}
                    <Text as="span" fontWeight="700" color={BRAND_COLORS.neutralText}>
                      {filteredData.length}
                    </Text>{" "}
                    records
                  </Text>

                  {hasSearch && (
                    <IconButton
                      aria-label="Clear search"
                      title="Clear search"
                      variant="ghost"
                      size="sm"
                      {...STANDARD_ICON_BUTTON_STYLES.sm}
                      type="button"
                      onClick={clearLookupSearch}
                    >
                      <FaTimes size={14} />
                    </IconButton>
                  )}
                </HStack>

                {/* TABLE */}
                <Box
                  overflowX="auto"
                  overflowY="auto"
                  flex="1"
                  minH={0}
                  borderWidth="1px"
                  borderColor={BRAND_COLORS.neutralBorder}
                  borderRadius={STANDARD_RADIUS.md}
                  outline="none"
                >
                  <Table.Root size="sm">
                    <Table.Header>
                      <Table.Row bg={BRAND_COLORS.subtleBg}>
                        {headers.map((h) => (
                          <Table.ColumnHeader
                            key={h.field}
                            h={STANDARD_SIZES.table.headerHeight}
                            fontSize="xs"
                            fontWeight="700"
                            color="gray.600"
                            textTransform="uppercase"
                            letterSpacing="wider"
                            whiteSpace="nowrap"
                          >
                            {h.label}
                          </Table.ColumnHeader>
                        ))}
                      </Table.Row>
                    </Table.Header>

                    <Table.Body>
                      {isLoading ? (
                        <Table.Row>
                          <Table.Cell colSpan={headers.length} p={0}>
                            <DataTableEmptyState
                              variant="loading"
                              title="Loading Records"
                              description="Please wait while the lookup updates."
                            />
                          </Table.Cell>
                        </Table.Row>
                      ) : error ? (
                        <Table.Row>
                          <Table.Cell colSpan={headers.length} p={0}>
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
                          </Table.Cell>
                        </Table.Row>
                      ) : paginatedData.length ? (
                        paginatedData.map((item, idx) => (
                          <Table.Row
                            key={idx}
                            _hover={{
                              bg: BRAND_COLORS.subtleBg,
                              cursor: "pointer",
                            }}
                            bg={
                              highlightIndex === idx
                                ? BRAND_COLORS.successBg
                                : undefined
                            }
                            transition={`background-color ${STANDARD_TRANSITIONS.hover}`}
                            _focusVisible={{
                              outline: "2px solid",
                              outlineColor: BRAND_COLORS.primaryGreen,
                              outlineOffset: "-2px",
                            }}
                            onMouseEnter={() => setHighlightIndex(idx)}
                            onClick={() => handleSelect(item)}
                            role="button"
                            tabIndex={0}
                            aria-label="Select lookup record"
                            onKeyDown={(event) => {
                              if (
                                event.key === "Enter" ||
                                event.key === " "
                              ) {
                                event.preventDefault();
                                handleSelect(item);
                              }
                            }}
                          >
                            {headers.map((h) => (
                              <Table.Cell
                                key={h.field}
                                color={BRAND_COLORS.neutralText}
                                whiteSpace="nowrap"
                                maxW="280px"
                                overflow="hidden"
                                textOverflow="ellipsis"
                                title={String(item[h.field] ?? "")}
                              >
                                {item[h.field]}
                              </Table.Cell>
                            ))}
                          </Table.Row>
                        ))
                      ) : (
                        <Table.Row>
                          <Table.Cell colSpan={headers.length} p={0}>
                            <DataTableEmptyState
                              title={emptyTitle}
                              description={emptyDescription}
                              actionLabel={hasSearch ? "Clear Search" : undefined}
                              onAction={hasSearch ? clearLookupSearch : undefined}
                            />
                          </Table.Cell>
                        </Table.Row>
                      )}
                    </Table.Body>
                  </Table.Root>
                </Box>

                {/* ================= PAGINATION (UNCHANGED STRUCTURE) ================= */}
                <Box
                  flexShrink={0}
                  mt={4}
                  pb={{
                    base: "calc(12px + env(safe-area-inset-bottom))",
                    md: 0,
                  }}
                >
                  <HStack
                    justify="space-between"
                    align="center"
                    flexWrap="wrap"
                    gap={3}
                  >
                    {/* ROWS PER PAGE */}
                    <HStack
                      flexWrap="wrap"
                      gap={2}
                      w={{ base: "100%", md: "auto" }}
                      justify={{ base: "center", md: "flex-start" }}
                      textAlign={{ base: "center", md: "left" }}
                    >
                      <Text whiteSpace="nowrap">Rows per page</Text>

                      <NativeSelect.Root size="sm" w="80px">
                        <NativeSelect.Field
                          aria-label="Rows per page"
                          value={pageSize}
                          onChange={(e) =>
                            handlePageSizeChange(Number(e.currentTarget.value))
                          }
                        >
                          {pageSizeOptions.map((ps) => (
                            <option key={ps} value={ps}>
                              {ps}
                            </option>
                          ))}
                        </NativeSelect.Field>
                        <NativeSelect.Indicator />
                      </NativeSelect.Root>
                    </HStack>

                    {/* PAGINATION */}
                    <HStack
                      flexWrap="wrap"
                      gap={1}
                      w={{ base: "100%", md: "auto" }}
                      justify={{ base: "center", md: "flex-end" }}
                      textAlign="center"
                    >
                      <Text fontSize="sm" whiteSpace="nowrap">
                        Page {page} of {totalPages} ({filteredData.length})
                      </Text>

                      <IconButton
                        aria-label="First page"
                        title="First page"
                        size="sm"
                        variant="outline"
                        {...STANDARD_ICON_BUTTON_STYLES.md}
                        type="button"
                        onClick={goFirst}
                        disabled={page === 1}
                      >
                        <ChevronsLeft size={16} />
                      </IconButton>

                      <IconButton
                        aria-label="Previous page"
                        title="Previous page"
                        size="sm"
                        variant="outline"
                        {...STANDARD_ICON_BUTTON_STYLES.md}
                        type="button"
                        onClick={goPrev}
                        disabled={page === 1}
                      >
                        <ChevronLeft size={16} />
                      </IconButton>

                      <IconButton
                        aria-label="Next page"
                        title="Next page"
                        size="sm"
                        variant="outline"
                        {...STANDARD_ICON_BUTTON_STYLES.md}
                        type="button"
                        onClick={goNext}
                        disabled={page === totalPages}
                      >
                        <ChevronRight size={16} />
                      </IconButton>

                      <IconButton
                        aria-label="Last page"
                        title="Last page"
                        size="sm"
                        variant="outline"
                        {...STANDARD_ICON_BUTTON_STYLES.md}
                        type="button"
                        onClick={goLast}
                        disabled={page === totalPages}
                      >
                        <ChevronsRight size={16} />
                      </IconButton>
                    </HStack>
                  </HStack>
                </Box>
              </Dialog.Body>
            </Dialog.Content>
          </Dialog.Positioner>
        </Portal>
      </Dialog.Root>
    </Box>
  );
};

export default LookUp;
