"use client";

import * as React from "react";
import {
  Box,
  HStack,
  SimpleGrid,
  Text,
  createListCollection,
} from "@chakra-ui/react";
import { toast } from "sonner";
import { SelectFloatingLabel } from "st-peter-ui";
import {
  FiCheckCircle,
  FiChevronLeft,
  FiChevronRight,
  FiClock,
  FiFileText,
  FiInbox,
  FiXCircle,
} from "react-icons/fi";

import DataTable from "@/components/common/reusable-tableV2/DataTable";
import type {
  BulkAction,
  RowAction,
} from "@/components/common/reusable-tableV2/types";

import { approvalConfig } from "../config/approval-config";
import { ApprovalDetailContent } from "./ApprovalDetailContent";
import type { ApprovalView } from "../data/types";
import { useMessageDialog } from "@/components/common/message-box/message-box-provider";
import {
  APPROVAL_BRAND_COLORS,
  approvalStatusBadgeStyleMap,
} from "../utils/colors";
import {
  STANDARD_CARD_ELEVATION_TOKENS,
  STANDARD_EMPTY_STATE_TOKENS,
  STANDARD_RADIUS,
  STANDARD_SHADOWS,
  STANDARD_SPACING,
  STANDARD_TRANSITIONS,
} from "@/lib/theme/standard-design-tokens";

type ApprovalSummaryStatus = "All" | "Pending" | "Approved" | "Denied";

type ApprovalSummaryItem = {
  label: string;
  eyebrow: string;
  description: string;
  status: ApprovalSummaryStatus;
  icon: React.ElementType<{ size?: number }>;
  tone: {
    bg: string;
    color: string;
    borderColor: string;
  };
};

const approvalSummaryItems: ApprovalSummaryItem[] = [
  {
    label: "Total Requests",
    eyebrow: "Requests",
    description: "All approval requests",
    status: "All",
    icon: FiFileText,
    tone: {
      bg: APPROVAL_BRAND_COLORS.subtleBg,
      color: APPROVAL_BRAND_COLORS.neutralText,
      borderColor: APPROVAL_BRAND_COLORS.neutralBorder,
    },
  },
  {
    label: "Pending",
    eyebrow: "Pending",
    description: "Requests awaiting action",
    status: "Pending",
    icon: FiClock,
    tone: {
      bg: APPROVAL_BRAND_COLORS.warningBg,
      color: APPROVAL_BRAND_COLORS.warningText,
      borderColor: APPROVAL_BRAND_COLORS.warningBorder,
    },
  },
  {
    label: "Approved",
    eyebrow: "Approved",
    description: "Approved requests",
    status: "Approved",
    icon: FiCheckCircle,
    tone: {
      bg: APPROVAL_BRAND_COLORS.successBg,
      color: APPROVAL_BRAND_COLORS.primaryGreen,
      borderColor: APPROVAL_BRAND_COLORS.primaryGreen,
    },
  },
  {
    label: "Denied",
    eyebrow: "Denied",
    description: "Denied requests",
    status: "Denied",
    icon: FiXCircle,
    tone: {
      bg: APPROVAL_BRAND_COLORS.errorBg,
      color: APPROVAL_BRAND_COLORS.destructiveRed,
      borderColor: APPROVAL_BRAND_COLORS.destructiveRed,
    },
  },
];

function getSummaryItemIndex(status: string) {
  const index = approvalSummaryItems.findIndex(
    (item) => item.status === status,
  );

  return index >= 0 ? index : 0;
}

const approvalTypeCollection = createListCollection({
  items: [
    {
      label: "Reassignment of Documents",
      value: "reassignment-doc",
    },
    {
      label: "Digital Remittance Slip (DRS)",
      value: "drs",
    },
    {
      label: "Movement of Employees",
      value: "movement-employees",
    },
    {
      label: "Reassignment of SA2",
      value: "reassignment-sa2",
    },
  ],
});

const statusCollection = createListCollection({
  items: [
    { label: "All Status", value: "All" },
    { label: "Pending", value: "Pending" },
    { label: "Approved", value: "Approved" },
    { label: "Denied", value: "Denied" },
  ],
});

function getApprovalStatus(row: any): string {
  return String(row.drs?.status ?? row.status ?? "");
}

function getApprovalSummary(data: any[]) {
  return data.reduce<Record<ApprovalSummaryStatus, number>>(
    (summary, row) => {
      const status = getApprovalStatus(row);

      summary.All += 1;

      if (
        status === "Pending" ||
        status === "Approved" ||
        status === "Denied"
      ) {
        summary[status] += 1;
      }

      return summary;
    },
    {
      All: 0,
      Pending: 0,
      Approved: 0,
      Denied: 0,
    },
  );
}

function ApprovalSummaryCards({
  summary,
  activeStatus,
  onStatusChange,
}: {
  summary: Record<ApprovalSummaryStatus, number>;
  activeStatus: string;
  onStatusChange: (status: ApprovalSummaryStatus) => void;
}) {
  const carouselRef = React.useRef<HTMLDivElement | null>(null);
  const cardRefs = React.useRef<Array<HTMLDivElement | null>>([]);
  const scrollEndTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );
  const activeIndex = getSummaryItemIndex(activeStatus);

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

  const selectStatusByIndex = React.useCallback(
    (index: number) => {
      const item =
        approvalSummaryItems[
          (index + approvalSummaryItems.length) % approvalSummaryItems.length
        ];

      onStatusChange(item.status);
    },
    [onStatusChange],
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

      const closestStatus = approvalSummaryItems[closestIndex]?.status;

      if (closestStatus && closestStatus !== activeStatus) {
        onStatusChange(closestStatus);
      }
    }, 120);
  }, [activeIndex, activeStatus, onStatusChange]);

  const renderSummaryCard = (
    item: ApprovalSummaryItem,
    layout: "carousel" | "grid",
  ) => {
    const Icon = item.icon;
    const isActive = activeStatus === item.status;
    const isCarousel = layout === "carousel";

    return (
      <Box
        as="button"
        aria-pressed={isActive}
        onClick={() => onStatusChange(item.status)}
        w="full"
        maxW="full"
        minW={0}
        minH={isCarousel ? "144px" : "112px"}
        p={{
          base: isCarousel ? STANDARD_SPACING.md : STANDARD_SPACING.sm,
          md: STANDARD_SPACING.md,
        }}
        borderWidth={isActive ? "2px" : "1px"}
        borderColor={
          isActive
            ? APPROVAL_BRAND_COLORS.primaryGreen
            : APPROVAL_BRAND_COLORS.neutralBorder
        }
        borderRadius={isCarousel ? "24px" : STANDARD_RADIUS.md}
        bg={
          isActive && isCarousel
            ? APPROVAL_BRAND_COLORS.successBg
            : APPROVAL_BRAND_COLORS.white
        }
        boxShadow={
          isActive
            ? STANDARD_SHADOWS.level2
            : STANDARD_CARD_ELEVATION_TOKENS.default.shadow
        }
        textAlign="left"
        transition={`border-color ${STANDARD_TRANSITIONS.hover}, background-color ${STANDARD_TRANSITIONS.hover}, box-shadow ${STANDARD_TRANSITIONS.hover}, transform ${STANDARD_TRANSITIONS.hover}`}
        _hover={{
          borderColor: isActive
            ? APPROVAL_BRAND_COLORS.primaryGreen
            : item.tone.borderColor,
          boxShadow: STANDARD_SHADOWS.level2,
          transform: "translateY(-1px)",
        }}
        _focusVisible={{
          outline: "2px solid",
          outlineColor: APPROVAL_BRAND_COLORS.primaryGreen,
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
              color={
                isActive
                  ? APPROVAL_BRAND_COLORS.primaryGreen
                  : APPROVAL_BRAND_COLORS.neutralText
              }
              fontSize={isCarousel ? "xs" : "sm"}
              fontWeight="700"
              lineHeight="1.4"
              textTransform={isCarousel ? "uppercase" : "none"}
            >
              {isCarousel ? item.eyebrow : item.label}
            </Text>
            <Text
              color={APPROVAL_BRAND_COLORS.neutralText}
              fontSize={{ base: isCarousel ? "3xl" : "2xl", md: "3xl" }}
              fontWeight="700"
              lineHeight="1.15"
              mt={isCarousel ? 3 : 2}
            >
              {summary[item.status]}
            </Text>
            {isCarousel && (
              <Text color="gray.600" fontSize="sm" lineHeight="1.5" mt={3}>
                {item.description}
              </Text>
            )}
          </Box>

          <Box
            display="grid"
            placeItems="center"
            boxSize={isCarousel ? "52px" : "40px"}
            borderRadius={isCarousel ? "18px" : STANDARD_RADIUS.full}
            bg={isCarousel && isActive ? "#DDF3E6" : item.tone.bg}
            color={
              isActive ? APPROVAL_BRAND_COLORS.primaryGreen : item.tone.color
            }
            borderWidth={isCarousel ? "0" : "1px"}
            borderColor={item.tone.borderColor}
            flexShrink={0}
          >
            <Icon size={isCarousel ? 23 : 19} />
          </Box>
        </HStack>
      </Box>
    );
  };

  return (
    <Box aria-label="Approval summary" role="group" minW={0}>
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
            {approvalSummaryItems.map((item, index) => (
              <Box
                key={item.status}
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
            aria-label="Previous approval status"
            display="grid"
            placeItems="center"
            boxSize="40px"
            borderRadius={STANDARD_RADIUS.full}
            color="gray.700"
            onClick={() => selectStatusByIndex(activeIndex - 1)}
            _hover={{ bg: "gray.50" }}
            _focusVisible={{
              outline: "2px solid",
              outlineColor: APPROVAL_BRAND_COLORS.primaryGreen,
              outlineOffset: "2px",
            }}
          >
            <FiChevronLeft size={18} />
          </Box>

          <HStack gap={2} align="center">
            {approvalSummaryItems.map((item, index) => {
              const isActive = index === activeIndex;

              return (
                <Box
                  key={item.status}
                  as="button"
                  aria-label={`Show ${item.label}`}
                  aria-pressed={isActive}
                  onClick={() => selectStatusByIndex(index)}
                  display="grid"
                  placeItems="center"
                  boxSize="32px"
                  borderRadius={STANDARD_RADIUS.full}
                  _focusVisible={{
                    outline: "2px solid",
                    outlineColor: APPROVAL_BRAND_COLORS.primaryGreen,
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
            aria-label="Next approval status"
            display="grid"
            placeItems="center"
            boxSize="40px"
            borderRadius={STANDARD_RADIUS.full}
            color="gray.700"
            onClick={() => selectStatusByIndex(activeIndex + 1)}
            _hover={{ bg: "gray.50" }}
            _focusVisible={{
              outline: "2px solid",
              outlineColor: APPROVAL_BRAND_COLORS.primaryGreen,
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
        gap={STANDARD_SPACING.sm}
      >
        {approvalSummaryItems.map((item) => {
          return (
            <React.Fragment key={item.status}>
              {renderSummaryCard(item, "grid")}
            </React.Fragment>
          );
        })}
      </SimpleGrid>
    </Box>
  );
}

function ApprovalsEmptyState() {
  return (
    <Box
      display="grid"
      justifyItems="center"
      gap={2}
      py={STANDARD_SPACING.md}
      color="gray.600"
    >
      <Box
        display="grid"
        placeItems="center"
        boxSize="40px"
        borderRadius={STANDARD_RADIUS.full}
        bg={APPROVAL_BRAND_COLORS.successBg}
        color={APPROVAL_BRAND_COLORS.primaryGreen}
      >
        <FiInbox size={20} />
      </Box>
      <Text
        fontWeight={STANDARD_EMPTY_STATE_TOKENS.titleFontWeight}
        color="gray.800"
      >
        No Records Available
      </Text>
      <Text
        fontSize="sm"
        fontWeight={STANDARD_EMPTY_STATE_TOKENS.descriptionFontWeight}
        color="gray.500"
      >
        Adjust the approval type or status filter to view more records.
      </Text>
    </Box>
  );
}

export function ApprovalsTable() {
  const { messageBox } = useMessageDialog();

  const [view, setView] = React.useState<ApprovalView>("reassignment-doc");

  const config = approvalConfig[view];

  const [dataByView, setDataByView] = React.useState<
    Record<ApprovalView, any[]>
  >(() => ({
    "reassignment-doc": approvalConfig["reassignment-doc"].data,
    drs: approvalConfig.drs.data,
    "movement-employees": approvalConfig["movement-employees"].data,
    "reassignment-sa2": approvalConfig["reassignment-sa2"].data,
  }));

  const data = dataByView[view];

  const approvalSummary = React.useMemo(() => getApprovalSummary(data), [data]);

  const [statusFilter, setStatusFilter] = React.useState<string>("Pending");
  React.useEffect(() => {
    setStatusFilter("Pending");
  }, [view]);

  const filteredData = React.useMemo(() => {
    if (statusFilter === "All") return data;

    return data.filter((row) => {
      return getApprovalStatus(row) === statusFilter;
    });
  }, [data, statusFilter]);

  function updateApprovalStatus(row: any, status: "Approved" | "Denied") {
    if (row.drs) {
      return {
        ...row,
        status,
        drs: {
          ...row.drs,
          status,
        },
      };
    }

    return {
      ...row,
      status,
    };
  }

  const handleApprove = React.useCallback(
    async (row: any) => {
      const confirmed = await messageBox({
        title: "CONFIRMATION",
        message: "Are you sure you want to approve this request?",
        confirmText: "Approve",
        variant: "confirmation",
      });

      if (!confirmed) return;

      const rowId = config.getRowId(row, 0);

      setDataByView((prev) => ({
        ...prev,
        [view]: prev[view].map((item, index) =>
          config.getRowId(item, index) === rowId
            ? updateApprovalStatus(item, "Approved")
            : item,
        ),
      }));

      toast.success("Request approved");
    },
    [config, messageBox, view],
  );

  const handleReject = React.useCallback(
    async (row: any) => {
      const confirmed = await messageBox({
        title: "CONFIRMATION",
        message: "Are you sure you want to deny this request?",
        confirmText: "Deny",
        variant: "confirmation",
      });

      if (!confirmed) return;

      const rowId = config.getRowId(row, 0);

      setDataByView((prev) => ({
        ...prev,
        [view]: prev[view].map((item, index) =>
          config.getRowId(item, index) === rowId
            ? updateApprovalStatus(item, "Denied")
            : item,
        ),
      }));

      toast.success("Request denied");
    },
    [config, messageBox, view],
  );

  const handleBulkApprove = React.useCallback(
    async (rows: any[]) => {
      const confirmed = await messageBox({
        title: "CONFIRMATION",
        message: `Are you sure you want to approve ${rows.length} selected request(s)?`,
        confirmText: "Approve",
        variant: "confirmation",
      });

      if (!confirmed) return;

      const selectedIds = new Set(
        rows.map((row, index) => config.getRowId(row, index)),
      );

      setDataByView((prev) => ({
        ...prev,
        [view]: prev[view].map((item, index) =>
          selectedIds.has(config.getRowId(item, index))
            ? updateApprovalStatus(item, "Approved")
            : item,
        ),
      }));

      toast.success(`Approved ${rows.length} request(s)`);
    },
    [config, messageBox, view],
  );

  const handleBulkDeny = React.useCallback(
    async (rows: any[]) => {
      const confirmed = await messageBox({
        title: "CONFIRMATION",
        message: `Are you sure you want to deny ${rows.length} selected request(s)?`,
        confirmText: "Deny",
        variant: "confirmation",
      });

      if (!confirmed) return;

      const selectedIds = new Set(
        rows.map((row, index) => config.getRowId(row, index)),
      );

      setDataByView((prev) => ({
        ...prev,
        [view]: prev[view].map((item, index) =>
          selectedIds.has(config.getRowId(item, index))
            ? updateApprovalStatus(item, "Denied")
            : item,
        ),
      }));

      toast.success(`Denied ${rows.length} request(s)`);
    },
    [config, messageBox, view],
  );

  const rowActions = React.useMemo<RowAction<any>[]>(
    () => [
      {
        id: "deny",
        label: "Deny",
        variant: "destructive",
        hidden: (row) => getApprovalStatus(row) !== "Pending",
        onClick: handleReject,
      },
      {
        id: "approve",
        label: "Approve",
        hidden: (row) => getApprovalStatus(row) !== "Pending",
        onClick: handleApprove,
      },
    ],
    [handleApprove, handleReject],
  );

  const bulkActions = React.useMemo<BulkAction<any>[]>(
    () => [
      {
        id: "bulk-reject",
        label: "Deny",
        variant: "destructive",
        onClick: handleBulkDeny,
      },
      {
        id: "bulk-approve",
        label: "Approve",
        onClick: handleBulkApprove,
      },
    ],
    [handleBulkApprove, handleBulkDeny],
  );

  return (
    <Box display="grid" gap={STANDARD_SPACING.sm}>
      <ApprovalSummaryCards
        summary={approvalSummary}
        activeStatus={statusFilter}
        onStatusChange={setStatusFilter}
      />

      <DataTable<any>
        key={view}
        headerContent={
          <SelectFloatingLabel
            label="Approval Type"
            collection={approvalTypeCollection}
            value={[view]}
            onValueChanged={(values) => {
              const selected = values[0] as ApprovalView;
              setView(selected);
            }}
            w="full"
          />
        }
        headerActions={
          <SelectFloatingLabel
            label="Status"
            collection={statusCollection}
            value={[statusFilter]}
            onValueChanged={(values) => {
              setStatusFilter(values[0] ?? "Pending");
            }}
            w={{ base: "full", md: "150px" }}
          />
        }
        data={filteredData}
        columns={config.columns}
        getRowId={config.getRowId}
        rowActions={rowActions}
        bulkActions={bulkActions}
        renderDetail={(row) => (
          <ApprovalDetailContent
            row={row}
            config={config}
            onApprove={(selectedRow, remarks) => {
              handleApprove(selectedRow);
              void remarks;
            }}
            onDeny={(selectedRow, remarks) => {
              handleReject(selectedRow);
              void remarks;
            }}
          />
        )}
        features={{
          search: true,
          filtering: true,
          sorting: true,
          pagination: true,
          columnToggle: true,
          selection: true,
          draggable: false,
          detailSidebar: true,
        }}
        mobileConfig={{
          viewMode: "accordion",
          primaryField: config.mobile.primaryField as any,
          secondaryField: config.mobile.secondaryField as any,
          badgeField: config.mobile.badgeField as any,
          visibleFields: config.mobile.visibleFields as any,
          labelMap: config.mobile.labelMap as any,
          valueFormatter: config.mobile.valueFormatter as any,
          badgeStyleMap: approvalStatusBadgeStyleMap,
        }}
        emptyState={<ApprovalsEmptyState />}
      />
    </Box>
  );
}
