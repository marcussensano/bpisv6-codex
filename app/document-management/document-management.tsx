"use client";

import { documents, EMPLOYEES } from "@/data/doc-management/documenttype";
import { Employee } from "@/data/doc-management/employeeSelector";
import {
  Box,
  Button,
  Flex,
  Grid,
  HStack,
  SimpleGrid,
  Text,
} from "@chakra-ui/react";
import React from "react";
import {
  LookupColumn,
  LookupField,
} from "../../components/common/reusable-lookup/LookUpField";
import { AnimatePresence, motion } from "framer-motion";
import DocumentTable from "./_components/DocumentTable";
import type { DocumentSummaryFilter } from "./_components/types";
import { Page } from "@/components/page/page";
import ProfileSectionCard from "@/components/saleforce/components/profile-section-card";
import { Tooltip } from "@/components/ui/tooltip";
import { BRAND_COLORS } from "@/lib/theme/brand-colors";
import { CARD_LAYOUT } from "@/lib/theme/layout-tokens";
import { DISPLAY_STATUS_STYLES } from "@/lib/theme/status-display-tokens";
import {
  STANDARD_BUTTON_STYLES,
  STANDARD_CARD_ELEVATION_TOKENS,
  STANDARD_RADIUS,
  STANDARD_SHADOWS,
  STANDARD_SPACING,
  STANDARD_TRANSITIONS,
} from "@/lib/theme/standard-design-tokens";
import {
  FiAlertTriangle,
  FiArchive,
  FiCheckCircle,
  FiChevronLeft,
  FiChevronRight,
  FiInbox,
} from "react-icons/fi";

const employeeColumns: LookupColumn<Employee>[] = [
  { key: "id", header: "Employee ID" },
  { key: "name", header: "Name" },
  { key: "branch", header: "Branch" },
];

const springTransition = {
  type: "spring" as const,
  duration: 0.3,
  bounce: 0,
};

const MotionBox = motion.create(Box);

type DocumentSummaryTone = "neutral" | "success" | "warning";

type DocumentSummaryItem = {
  label: string;
  value: number;
  description: string;
  filter: DocumentSummaryFilter;
  icon: React.ElementType<{ size?: number }>;
  tone: DocumentSummaryTone;
};

function getSummaryItemIndex(
  items: DocumentSummaryItem[],
  filter: DocumentSummaryFilter,
) {
  const index = items.findIndex((item) => item.filter === filter);

  return index >= 0 ? index : 0;
}

const DocumentManagement = () => {
  const breadItem = [{ label: "Home" }, { label: "Document Management" }];
  const [selectedEmployee, setSelectedEmployee] =
    React.useState<Employee | null>(null);
  const [activeSummaryFilter, setActiveSummaryFilter] =
    React.useState<DocumentSummaryFilter>("All");
  const visibleDocuments = React.useMemo(() => {
    if (!selectedEmployee) return documents;

    return documents.filter(
      (document) => document.salesForceId === selectedEmployee.id,
    );
  }, [selectedEmployee]);
  const assignedCount = visibleDocuments.filter(
    (document) => document.salesForceId && document.assignedTo,
  ).length;
  const unassignedCount = visibleDocuments.length - assignedCount;
  const lowRemainingCount = visibleDocuments.filter(
    (document) => Number(document.remainingQty || 0) <= 5,
  ).length;
  const summaryItems = React.useMemo<DocumentSummaryItem[]>(
    () => [
      {
        label: selectedEmployee ? "Displayed Documents" : "Total Documents",
        value: visibleDocuments.length,
        description: "All documents",
        filter: "All",
        icon: FiArchive,
        tone: "neutral",
      },
      {
        label: "Assigned",
        value: assignedCount,
        description: "Assigned documents",
        filter: "Assigned",
        icon: FiCheckCircle,
        tone: "success",
      },
      {
        label: "Unassigned",
        value: unassignedCount,
        description: "Unassigned documents",
        filter: "Unassigned",
        icon: FiInbox,
        tone: "neutral",
      },
      {
        label: "Low / Empty Remaining",
        value: lowRemainingCount,
        description: "Documents low quantity",
        filter: "LowRemaining",
        icon: FiAlertTriangle,
        tone: "warning",
      },
    ],
    [
      assignedCount,
      lowRemainingCount,
      selectedEmployee,
      unassignedCount,
      visibleDocuments.length,
    ],
  );

  return (
    <Page
      breadcrumbItems={breadItem}
      title="Document Management"
      description="Assign, review, block, and reassign document series by employee."
      actionComponent={
        <Box
          w={{ base: "full", md: "320px", lg: "360px" }}
          ml={{ base: 0, md: "auto" }}
          flexShrink={0}
        >
          <LookupField<Employee>
            label=""
            placeholder="Search by agent name or sales force ID..."
            modalTitle="Search Employee"
            columns={employeeColumns}
            dataSource={EMPLOYEES}
            searchKeys={["id", "name", "branch"]}
            onSelect={setSelectedEmployee}
            renderDisplay={(employee) => `${employee.name} (${employee.id})`}
            value={selectedEmployee}
            mobileItemConfig={{
              primaryText: (employee) => employee.name,
              secondaryText: (employee) => employee.branch,
              metaText: (employee) => employee.id,
              avatar: {
                getText: (employee) =>
                  employee.name
                    .split(" ")
                    .slice(0, 2)
                    .map((part) => part[0])
                    .join("")
                    .toUpperCase(),
              },
            }}
          />
        </Box>
      }
    >
      <Flex
        direction="column"
        pt={{ base: 2, md: 3 }}
        gap={{ base: CARD_LAYOUT.gap.base, md: CARD_LAYOUT.gap.md }}
      >
        <DocumentSummaryCards
          items={summaryItems}
          activeFilter={activeSummaryFilter}
          onFilterChange={setActiveSummaryFilter}
        />

        <ProfileSectionCard
          title={selectedEmployee ? "Selected Employee" : "Employee Search"}
          description={
            selectedEmployee
              ? "You are viewing documents for this employee. Clear the selection to return to all document series."
              : "Select an employee to assign new document series or review their assigned documents."
          }
        >
          {selectedEmployee ? (
            <Flex
              direction={{ base: "column", lg: "row" }}
              align={{ base: "stretch", lg: "end" }}
              gap={{ base: 4, lg: 5 }}
            >
              <Grid
                as="dl"
                flex="1"
                minW={0}
                templateColumns={{
                  base: "1fr",
                  md: "repeat(3, minmax(0, 1fr))",
                }}
                columnGap={5}
                rowGap={3}
              >
                {[
                  { label: "Employee ID", value: selectedEmployee.id },
                  { label: "Name", value: selectedEmployee.name },
                  { label: "Branch", value: selectedEmployee.branch },
                ].map((detail) => (
                  <EmployeeDetail
                    key={detail.label}
                    label={detail.label}
                    value={detail.value}
                  />
                ))}
              </Grid>

              <Button
                type="button"
                variant="outline"
                {...STANDARD_BUTTON_STYLES.md}
                color={BRAND_COLORS.primaryGreen}
                borderColor={BRAND_COLORS.primaryGreen}
                _hover={{
                  bg: BRAND_COLORS.successBg,
                  color: BRAND_COLORS.primaryGreen,
                }}
                w={{ base: "full", lg: "auto" }}
                flexShrink={0}
                onClick={() => setSelectedEmployee(null)}
              >
                Clear Employee Selection
              </Button>
            </Flex>
          ) : (
            <Box>
              <Text color="gray.500" fontSize="sm">
                No employee selected. Use the search field above to filter and
                assign documents for a specific employee.
              </Text>
            </Box>
          )}
        </ProfileSectionCard>

        <AnimatePresence>
          {selectedEmployee && (
            <MotionBox
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={springTransition}
              overflow="hidden"
            >
              <DocumentTable
                employee={selectedEmployee}
                summaryFilter={activeSummaryFilter}
              />
            </MotionBox>
          )}
        </AnimatePresence>

        {!selectedEmployee && (
          <DocumentTable
            employee={selectedEmployee}
            summaryFilter={activeSummaryFilter}
          />
        )}
      </Flex>
    </Page>
  );
};

function EmployeeDetail({ label, value }: { label: string; value: string }) {
  return (
    <Box
      minW={0}
      display={{ base: "grid", md: "block" }}
      gridTemplateColumns={{ base: "minmax(104px, 38%) minmax(0, 1fr)" }}
      columnGap={3}
      alignItems="start"
    >
      <Text
        as="dt"
        color="gray.600"
        fontSize="sm"
        lineHeight="1.4"
        mb={{ base: 0, md: 1 }}
      >
        {label}
      </Text>

      <Tooltip content={value} showArrow openDelay={300}>
        <Text
          as="dd"
          title={value}
          color={BRAND_COLORS.neutralText}
          fontSize="sm"
          fontWeight="700"
          lineHeight="1.5"
          minW={0}
          overflow="hidden"
          textAlign={{ base: "right", md: "left" }}
          textOverflow="ellipsis"
          whiteSpace={{ base: "normal", md: "nowrap" }}
          wordBreak="break-word"
        >
          {value}
        </Text>
      </Tooltip>
    </Box>
  );
}

function DocumentSummaryCards({
  items,
  activeFilter,
  onFilterChange,
}: {
  items: DocumentSummaryItem[];
  activeFilter: DocumentSummaryFilter;
  onFilterChange: (filter: DocumentSummaryFilter) => void;
}) {
  const carouselRef = React.useRef<HTMLDivElement | null>(null);
  const cardRefs = React.useRef<Array<HTMLDivElement | null>>([]);
  const scrollEndTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );
  const activeIndex = getSummaryItemIndex(items, activeFilter);

  React.useEffect(() => {
    const activeCard = cardRefs.current[activeIndex];

    if (!activeCard) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    activeCard.scrollIntoView({
      behavior: prefersReducedMotion ? "auto" : "smooth",
      block: "nearest",
      inline: "center",
    });
  }, [activeIndex]);

  React.useEffect(() => {
    return () => {
      if (scrollEndTimerRef.current) {
        clearTimeout(scrollEndTimerRef.current);
      }
    };
  }, []);

  const selectFilterByIndex = React.useCallback(
    (index: number) => {
      const item = items[(index + items.length) % items.length];

      onFilterChange(item.filter);
    },
    [items, onFilterChange],
  );

  const handleCarouselScroll = React.useCallback(() => {
    if (scrollEndTimerRef.current) {
      clearTimeout(scrollEndTimerRef.current);
    }

    scrollEndTimerRef.current = setTimeout(() => {
      const carousel = carouselRef.current;

      if (!carousel) return;

      const carouselCenter = carousel.scrollLeft + carousel.clientWidth / 2;
      let closestIndex = activeIndex;
      let closestDistance = Number.POSITIVE_INFINITY;

      cardRefs.current.forEach((card, index) => {
        if (!card) return;

        const cardCenter = card.offsetLeft + card.offsetWidth / 2;
        const distance = Math.abs(carouselCenter - cardCenter);

        if (distance < closestDistance) {
          closestDistance = distance;
          closestIndex = index;
        }
      });

      const closestFilter = items[closestIndex]?.filter;

      if (closestFilter && closestFilter !== activeFilter) {
        onFilterChange(closestFilter);
      }
    }, 120);
  }, [activeFilter, activeIndex, items, onFilterChange]);

  const renderSummaryCard = (
    item: DocumentSummaryItem,
    layout: "carousel" | "grid",
  ) => {
    const Icon = item.icon;
    const isActive = item.filter === activeFilter;
    const isCarousel = layout === "carousel";
    const style = getDocumentSummaryStyle(item.tone, isActive);

    return (
      <Box
        as="button"
        aria-pressed={isActive}
        aria-label={`Filter documents by ${item.label}`}
        onClick={() => onFilterChange(item.filter)}
        w="full"
        maxW="full"
        minW={0}
        minH={isCarousel ? "144px" : "112px"}
        p={{ base: STANDARD_SPACING.md, md: STANDARD_SPACING.md }}
        bg={style.bg}
        borderWidth={isActive ? "2px" : "1px"}
        borderColor={style.borderColor}
        borderRadius={isCarousel ? "24px" : STANDARD_RADIUS.md}
        boxShadow={
          isActive
            ? STANDARD_SHADOWS.level2
            : STANDARD_CARD_ELEVATION_TOKENS.default.shadow
        }
        textAlign="left"
        transition={`border-color ${STANDARD_TRANSITIONS.hover}, background-color ${STANDARD_TRANSITIONS.hover}, box-shadow ${STANDARD_TRANSITIONS.hover}, transform ${STANDARD_TRANSITIONS.hover}`}
        _hover={{
          borderColor: style.color,
          boxShadow: STANDARD_SHADOWS.level2,
          transform: "translateY(-1px)",
        }}
        _focusVisible={{
          outline: "2px solid",
          outlineColor: BRAND_COLORS.primaryGreen,
          outlineOffset: "2px",
        }}
        css={{
          "@media (prefers-reduced-motion: reduce)": {
            transitionDuration: "0.01ms",
          },
        }}
      >
        <HStack align="flex-start" justify="space-between" gap={3}>
          <Box minW={0}>
            <Text
              color={style.color}
              fontSize={isCarousel ? "xs" : "sm"}
              fontWeight="700"
              lineHeight="1.4"
              textTransform={isCarousel ? "uppercase" : "none"}
            >
              {item.label}
            </Text>
            <Text
              mt={isCarousel ? 3 : 2}
              color={BRAND_COLORS.neutralText}
              fontSize={{ base: isCarousel ? "3xl" : "2xl", md: "2xl" }}
              fontWeight="700"
              lineHeight="1.15"
            >
              {item.value}
            </Text>
            {isCarousel && (
              <Text mt={3} color="gray.600" fontSize="sm" lineHeight="1.5">
                {item.description}
              </Text>
            )}
          </Box>

          {isCarousel && (
            <Box
              display="grid"
              placeItems="center"
              boxSize="52px"
              borderRadius="18px"
              bg={style.iconBg}
              color={style.color}
              flexShrink={0}
            >
              <Icon size={23} />
            </Box>
          )}
        </HStack>
      </Box>
    );
  };

  return (
    <Box aria-label="Document summary" role="group" minW={0}>
      <Box display={{ base: "block", md: "none" }} minW={0}>
        {/* <HStack color="gray.600" fontSize="sm" gap={2} minH="24px">
          <HStack aria-hidden="true" color="gray.500" gap={0}>
            <FiChevronLeft size={14} />
            <FiChevronRight size={14} />
          </HStack>
          <Text>Swipe cards to switch table</Text>
        </HStack> */}

        <Box
          mt={STANDARD_SPACING.sm}
          w="full"
          maxW="full"
          minW={0}
          overflow="hidden"
        >
          <Box
            ref={carouselRef}
            display="flex"
            w="full"
            maxW="full"
            minW={0}
            px="16px"
            py="4px"
            overflowX="auto"
            overscrollBehaviorX="contain"
            scrollBehavior="smooth"
            scrollPaddingInline="16px"
            scrollSnapType="x mandatory"
            onScroll={handleCarouselScroll}
            css={{
              scrollbarWidth: "none",
              WebkitOverflowScrolling: "touch",
              "&::-webkit-scrollbar": {
                display: "none",
              },
              "@media (prefers-reduced-motion: reduce)": {
                scrollBehavior: "auto",
              },
            }}
          >
            {items.map((item, index) => (
              <Box
                key={item.filter}
                ref={(node: HTMLDivElement | null) => {
                  cardRefs.current[index] = node;
                }}
                flex="0 0 calc(100% - 32px)"
                maxW="calc(100% - 32px)"
                w="calc(100% - 32px)"
                minW={0}
                scrollSnapAlign="center"
                mx="2"
              >
                {renderSummaryCard(item, "carousel")}
              </Box>
            ))}
          </Box>
        </Box>

        <HStack justify="center" gap={3} mt={STANDARD_SPACING.sm}>
          <Box
            as="button"
            aria-label="Previous document summary"
            display="grid"
            placeItems="center"
            boxSize="40px"
            borderRadius={STANDARD_RADIUS.full}
            color="gray.700"
            onClick={() => selectFilterByIndex(activeIndex - 1)}
            _hover={{ bg: "gray.50" }}
            _focusVisible={{
              outline: "2px solid",
              outlineColor: BRAND_COLORS.primaryGreen,
              outlineOffset: "2px",
            }}
          >
            <FiChevronLeft size={18} />
          </Box>

          <HStack gap={2} align="center">
            {items.map((item, index) => {
              const isActive = index === activeIndex;

              return (
                <Box
                  key={item.filter}
                  as="button"
                  aria-label={`Show ${item.label}`}
                  aria-pressed={isActive}
                  onClick={() => selectFilterByIndex(index)}
                  display="grid"
                  placeItems="center"
                  boxSize="32px"
                  borderRadius={STANDARD_RADIUS.full}
                  _focusVisible={{
                    outline: "2px solid",
                    outlineColor: BRAND_COLORS.primaryGreen,
                    outlineOffset: "2px",
                  }}
                >
                  <Box
                    boxSize={isActive ? "10px" : "9px"}
                    borderRadius={STANDARD_RADIUS.full}
                    bg={isActive ? "gray.900" : "gray.200"}
                  />
                </Box>
              );
            })}
          </HStack>

          <Box
            as="button"
            aria-label="Next document summary"
            display="grid"
            placeItems="center"
            boxSize="40px"
            borderRadius={STANDARD_RADIUS.full}
            color="gray.700"
            onClick={() => selectFilterByIndex(activeIndex + 1)}
            _hover={{ bg: "gray.50" }}
            _focusVisible={{
              outline: "2px solid",
              outlineColor: BRAND_COLORS.primaryGreen,
              outlineOffset: "2px",
            }}
          >
            <FiChevronRight size={18} />
          </Box>
        </HStack>
      </Box>

      <SimpleGrid
        display={{ base: "none", md: "grid" }}
        columns={{ md: 2, xl: 4 }}
        columnGap={4}
        rowGap={3}
        alignItems="start"
      >
        {items.map((item) => (
          <React.Fragment key={item.filter}>
            {renderSummaryCard(item, "grid")}
          </React.Fragment>
        ))}
      </SimpleGrid>
    </Box>
  );
}

function getDocumentSummaryStyle(tone: DocumentSummaryTone, isActive: boolean) {
  const style =
    tone === "success"
      ? DISPLAY_STATUS_STYLES.approved
      : tone === "warning"
        ? DISPLAY_STATUS_STYLES.pending
        : DISPLAY_STATUS_STYLES.fallback;

  if (isActive) {
    return {
      bg: style.bg,
      borderColor: style.borderColor,
      color: style.color,
      iconBg: style.bg,
    };
  }

  return {
    bg: BRAND_COLORS.white,
    borderColor: "#E5E7EB",
    color: BRAND_COLORS.neutralText,
    iconBg: "#F3F4F6",
  };
}

export default DocumentManagement;
