"use client";

import {
  Badge,
  Box,
  Button,
  Flex,
  Grid,
  Separator,
  Table,
  TableScrollArea,
  Text,
} from "@chakra-ui/react";
import { useMemo, useState } from "react";
import {
  LuArrowRight,
  LuChevronLeft,
  LuChevronRight,
  LuCircleCheck,
  LuCreditCard,
  LuLock,
  LuTrash,
  LuWalletCards,
} from "react-icons/lu";
import { PrimaryMdFlexButton, SecondaryMdFlexButton } from "st-peter-ui";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { Page } from "@/components/page/page";
import { useMessageDialog } from "@/components/common/message-box/message-box-provider";
import { BRAND_COLORS, STANDARD_COLOR_TOKENS } from "@/lib/theme/brand-colors";
import {
  COMPACT_FONT_SIZES,
  STANDARD_BUTTON_STYLES,
  STANDARD_CARD_ELEVATION_TOKENS,
  STANDARD_ICON_BUTTON_STYLES,
  STANDARD_RADIUS,
  STANDARD_SHADOWS,
  STANDARD_SPACING,
  STANDARD_TRANSITIONS,
} from "@/lib/theme/standard-design-tokens";
import { drsItems, samplePayments } from "../data/paymentDetails";
import type { DepositHdr, DrsRowData } from "../data/payment.types";
import { DrsFunction } from "../utils/drsFunction";

const PAGE_SIZE = 5;
type PaymentTab = "records" | "breakdown";

type SummaryTileProps = {
  label: string;
  value: string;
  helper: string;
  tone?: "green" | "neutral" | "orange";
};

const summaryToneStyles = {
  green: {
    color: BRAND_COLORS.darkGreen,
    bg: BRAND_COLORS.successBg,
  },
  neutral: {
    color: BRAND_COLORS.neutralText,
    bg: BRAND_COLORS.subtleBg,
  },
  orange: {
    color: BRAND_COLORS.warningText,
    bg: BRAND_COLORS.warningBg,
  },
} as const;

function getShortDrsName(name?: string) {
  if (!name) return "No DRS";

  // return `${name.slice(0, 7)}...${name.slice(-4)}`;
  return name;
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

function formatDepositAmount(value?: string) {
  const numericValue = Number(value?.replace(/[^\d.-]/g, "") ?? 0);

  return formatCurrency(Number.isFinite(numericValue) ? numericValue : 0);
}

function formatMetricValue(value?: number | string) {
  if (typeof value === "number") {
    return String(value);
  }

  return value ?? "0";
}

function SummaryTile({
  label,
  value,
  helper,
  tone = "neutral",
}: SummaryTileProps) {
  const styles = summaryToneStyles[tone];

  return (
    <Box
      minH={{ base: "104px", md: "112px" }}
      p={{ base: STANDARD_SPACING.xs, md: STANDARD_SPACING.sm }}
      borderWidth="1px"
      borderColor={BRAND_COLORS.neutralBorder}
      borderRadius={STANDARD_RADIUS.lg}
      bg={styles.bg}
    >
      <Text fontSize={COMPACT_FONT_SIZES.caption} color="gray.600">
        {label}
      </Text>
      <Text
        mt="1"
        fontSize={{ base: COMPACT_FONT_SIZES.amount, md: "xl" }}
        fontWeight="semibold"
        lineHeight="1.2"
        color={tone === "neutral" ? BRAND_COLORS.black : styles.color}
      >
        {value}
      </Text>
      <Flex mt="2" align="center" gap="2" color={styles.color}>
        <Box
          boxSize="6px"
          flexShrink={0}
          borderRadius={STANDARD_RADIUS.full}
          bg={styles.color}
        />
        <Text fontSize={COMPACT_FONT_SIZES.caption}>{helper}</Text>
      </Flex>
    </Box>
  );
}

function MobileSummaryItem({
  label,
  value,
  emphasis = false,
}: {
  label: string;
  value: string;
  emphasis?: boolean;
}) {
  return (
    <Box minW={0}>
      <Text fontSize={COMPACT_FONT_SIZES.caption} color="gray.600">
        {label}
      </Text>
      <Text
        mt="1"
        fontSize={COMPACT_FONT_SIZES.body}
        fontWeight={emphasis ? "semibold" : "medium"}
        color={emphasis ? BRAND_COLORS.darkGreen : BRAND_COLORS.neutralText}
        truncate
      >
        {value}
      </Text>
    </Box>
  );
}

function MobileQueueSummary({
  nextRequiredDrs,
  latestDeletableDrs,
  queueDepth,
  lockedCount,
  paymentCount,
}: {
  nextRequiredDrs?: DepositHdr;
  latestDeletableDrs?: DepositHdr;
  queueDepth: number;
  lockedCount: number;
  paymentCount: number;
}) {
  return (
    <Box
      display={{ base: "block", md: "none" }}
      overflow="hidden"
      borderWidth="1px"
      borderColor={BRAND_COLORS.neutralBorder}
      borderRadius={STANDARD_RADIUS.lg}
      bg={BRAND_COLORS.white}
      boxShadow={STANDARD_SHADOWS.level1}
    >
      <Box px={STANDARD_SPACING.sm} py={STANDARD_SPACING.sm}>
        <MobileSummaryItem
          label="Next to encode"
          value={getShortDrsName(nextRequiredDrs?.name)}
          emphasis
        />
      </Box>
      <Separator />
      <Grid templateColumns="repeat(3, minmax(0, 1fr))">
        <Box px={STANDARD_SPACING.sm} py={STANDARD_SPACING.xs}>
          <MobileSummaryItem label="Queue" value={String(queueDepth)} />
        </Box>
        <Box
          px={STANDARD_SPACING.sm}
          py={STANDARD_SPACING.xs}
          borderLeftWidth="1px"
          borderRightWidth="1px"
          borderColor={BRAND_COLORS.neutralBorder}
        >
          <MobileSummaryItem label="Locked" value={String(lockedCount)} />
        </Box>
        <Box px={STANDARD_SPACING.sm} py={STANDARD_SPACING.xs}>
          <MobileSummaryItem label="Payments" value={String(paymentCount)} />
        </Box>
      </Grid>
      <Separator />
      <Box px={STANDARD_SPACING.sm} py={STANDARD_SPACING.xs}>
        <MobileSummaryItem
          label="Deletable"
          value={getShortDrsName(latestDeletableDrs?.name)}
        />
      </Box>
    </Box>
  );
}

function QueuePosition({ index, isNext }: { index: number; isNext: boolean }) {
  return (
    <Flex
      boxSize="32px"
      flexShrink={0}
      align="center"
      justify="center"
      borderRadius={STANDARD_RADIUS.full}
      bg={isNext ? BRAND_COLORS.primaryGreen : BRAND_COLORS.subtleBg}
      color={isNext ? BRAND_COLORS.white : "gray.500"}
      fontWeight="semibold"
    >
      {index + 1}
    </Flex>
  );
}

function QueueStatus({
  isNext,
  canDelete,
}: {
  isNext: boolean;
  canDelete: boolean;
}) {
  if (isNext) {
    return (
      <Badge colorPalette="green" variant="subtle">
        To be encoded
      </Badge>
    );
  }

  if (canDelete) {
    return (
      <Badge colorPalette="orange" variant="subtle">
        Newest
      </Badge>
    );
  }

  return (
    <Badge colorPalette="gray" variant="subtle">
      <Flex align="center" gap="1">
        <LuLock />
        Locked
      </Flex>
    </Badge>
  );
}

function MobileQueueCard({
  item,
  index,
  isNext,
  canDelete,
  isSelected,
  paymentCount,
  onSelect,
  onDelete,
}: {
  item: DepositHdr;
  index: number;
  isNext: boolean;
  canDelete: boolean;
  isSelected: boolean;
  paymentCount: number;
  onSelect: () => void;
  onDelete: () => void;
}) {
  return (
    <Box
      role="button"
      tabIndex={0}
      width="full"
      cursor="pointer"
      textAlign="left"
      px={STANDARD_SPACING.sm}
      py={STANDARD_SPACING.sm}
      borderBottomWidth="1px"
      borderColor={BRAND_COLORS.neutralBorder}
      borderLeftWidth={isNext ? "3px" : "0"}
      borderLeftColor={isNext ? BRAND_COLORS.primaryGreen : "transparent"}
      bg={isNext || isSelected ? BRAND_COLORS.successBg : BRAND_COLORS.white}
      transition={`background ${STANDARD_TRANSITIONS.hover}`}
      _hover={{ bg: BRAND_COLORS.subtleBg }}
      onClick={onSelect}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onSelect();
        }
      }}
    >
      <Flex align="flex-start" gap={STANDARD_SPACING.xs}>
        <QueuePosition index={index} isNext={isNext} />
        <Box flex="1" minW={0}>
          <Flex align="flex-start" justify="space-between" gap="2">
            <Box minW={0} flex="1">
              <Text
                fontSize={COMPACT_FONT_SIZES.body}
                fontWeight={isNext ? "semibold" : "medium"}
                color={
                  isNext ? BRAND_COLORS.darkGreen : BRAND_COLORS.neutralText
                }
                lineClamp="2"
              >
                {getShortDrsName(item.name)}
              </Text>
            </Box>
            <QueueStatus isNext={isNext} canDelete={canDelete} />
          </Flex>

          <Flex
            mt="2"
            align={{ base: "flex-start", sm: "center" }}
            justify="space-between"
            gap={STANDARD_SPACING.xs}
            direction={{ base: "column", sm: "row" }}
          >
            <Box minW={0}>
              <Text fontSize={COMPACT_FONT_SIZES.caption} color="gray.600">
                {paymentCount} payments
              </Text>
              <Text
                mt="1"
                fontSize={COMPACT_FONT_SIZES.caption}
                color={isNext ? BRAND_COLORS.darkGreen : "gray.600"}
              >
                {isNext
                  ? "Encode this first"
                  : canDelete
                    ? "Delete available"
                    : "Waiting in queue"}
              </Text>
            </Box>

            <Flex
              align="center"
              justify="space-between"
              gap={STANDARD_SPACING.xs}
              width={{ base: "full", sm: "auto" }}
            >
              <Text
                fontSize={COMPACT_FONT_SIZES.body}
                fontWeight="semibold"
                color={BRAND_COLORS.neutralText}
              >
                {formatDepositAmount(item.Amount)}
              </Text>

              {canDelete && (
                <Button
                  aria-label={`Delete ${item.name}`}
                  title={`Delete ${item.name}`}
                  variant="outline"
                  color={BRAND_COLORS.destructiveRed}
                  borderColor={BRAND_COLORS.destructiveRed}
                  size="xs"
                  {...STANDARD_ICON_BUTTON_STYLES.sm}
                  onClick={(event) => {
                    event.stopPropagation();
                    onDelete();
                  }}
                >
                  <LuTrash />
                </Button>
              )}
            </Flex>
          </Flex>
        </Box>
      </Flex>
    </Box>
  );
}

function MobileDetailItem({ label, value }: { label: string; value: string }) {
  return (
    <Flex
      minW={0}
      align="flex-start"
      justify="space-between"
      gap={STANDARD_SPACING.xs}
      py="1"
    >
      <Text
        flexShrink={0}
        fontSize={COMPACT_FONT_SIZES.caption}
        color="gray.600"
      >
        {label}
      </Text>
      <Text
        flex="1"
        fontSize={COMPACT_FONT_SIZES.body}
        fontWeight="medium"
        color={BRAND_COLORS.neutralText}
        wordBreak="break-word"
        textAlign="right"
      >
        {value}
      </Text>
    </Flex>
  );
}

function MobileMetricRow({
  label,
  value,
  accent = false,
  withDivider = false,
}: {
  label: string;
  value: string;
  accent?: boolean;
  withDivider?: boolean;
}) {
  return (
    <Flex
      align="center"
      justify="space-between"
      gap={STANDARD_SPACING.xs}
      py="1"
      borderTopWidth={withDivider ? "1px" : "0"}
      borderColor={BRAND_COLORS.neutralBorder}
    >
      <Text fontSize={COMPACT_FONT_SIZES.caption} color="gray.600">
        {label}
      </Text>
      <Text
        fontSize={COMPACT_FONT_SIZES.body}
        fontWeight={accent ? "semibold" : "medium"}
        color={accent ? BRAND_COLORS.darkGreen : BRAND_COLORS.neutralText}
        textAlign="right"
      >
        {value}
      </Text>
    </Flex>
  );
}

function Metric({
  label,
  value,
  accent = false,
}: {
  label: string;
  value: string;
  accent?: boolean;
}) {
  return (
    <Box
      minW="132px"
      px={STANDARD_SPACING.xs}
      py={STANDARD_SPACING.xs}
      borderWidth="1px"
      borderColor={BRAND_COLORS.neutralBorder}
      borderRadius={STANDARD_RADIUS.md}
      bg={STANDARD_COLOR_TOKENS.brand.subtleBg}
    >
      <Text fontSize={COMPACT_FONT_SIZES.caption} color="gray.600">
        {label}
      </Text>
      <Text
        mt="1"
        fontSize={{ base: COMPACT_FONT_SIZES.amount, md: "xl" }}
        lineHeight="1.2"
        color={accent ? BRAND_COLORS.darkGreen : BRAND_COLORS.black}
      >
        {value}
      </Text>
    </Box>
  );
}

function TabButton({
  children,
  isActive,
  onClick,
}: {
  children: React.ReactNode;
  isActive: boolean;
  onClick: () => void;
}) {
  return (
    <Button
      h="44px"
      px={{ base: "2", md: "4" }}
      borderRadius={{ base: STANDARD_RADIUS.md, md: "0" }}
      borderWidth={{ base: "1px", md: "0" }}
      borderBottomWidth={{ base: "1px", md: "3px" }}
      flex={{ base: "1", md: "unset" }}
      minW={{ base: "0", md: "fit-content" }}
      borderColor={{
        base: isActive ? BRAND_COLORS.primaryGreen : BRAND_COLORS.neutralBorder,
        md: isActive ? BRAND_COLORS.primaryGreen : "transparent",
      }}
      bg={{
        base: isActive ? BRAND_COLORS.successBg : BRAND_COLORS.white,
        md: "transparent",
      }}
      color={isActive ? BRAND_COLORS.darkGreen : "gray.600"}
      fontSize={{
        base: COMPACT_FONT_SIZES.caption,
        sm: COMPACT_FONT_SIZES.body,
      }}
      fontWeight={isActive ? "semibold" : "medium"}
      textAlign="center"
      lineHeight="1.2"
      _hover={{ bg: BRAND_COLORS.subtleBg }}
      onClick={onClick}
    >
      {children}
    </Button>
  );
}

function PaymentRecordsTable({ rows }: { rows: DrsRowData[] }) {
  return (
    <Table.Root size="sm" variant="line">
      <Table.Header>
        <Table.Row bg={BRAND_COLORS.subtleBg}>
          <Table.ColumnHeader>LPA</Table.ColumnHeader>
          <Table.ColumnHeader>Planholder</Table.ColumnHeader>
          <Table.ColumnHeader>Inst no.</Table.ColumnHeader>
          <Table.ColumnHeader>SI date</Table.ColumnHeader>
          <Table.ColumnHeader>SI no.</Table.ColumnHeader>
          <Table.ColumnHeader>PC</Table.ColumnHeader>
          <Table.ColumnHeader>Remarks</Table.ColumnHeader>
          <Table.ColumnHeader>Aging</Table.ColumnHeader>
        </Table.Row>
      </Table.Header>
      <Table.Body>
        {rows.map((row) => (
          <Table.Row key={`${row.LPANo}-${row.SI}`}>
            <Table.Cell fontWeight="medium">{row.LPANo}</Table.Cell>
            <Table.Cell>{row.name}</Table.Cell>
            <Table.Cell>{row.InstNo}</Table.Cell>
            <Table.Cell>{row.SIDate}</Table.Cell>
            <Table.Cell>{row.SI}</Table.Cell>
            <Table.Cell>{row.PayClass}</Table.Cell>
            <Table.Cell>{row.remarks}</Table.Cell>
            <Table.Cell>{row.aging}</Table.Cell>
          </Table.Row>
        ))}
      </Table.Body>
    </Table.Root>
  );
}

function FinancialBreakdownTable({ rows }: { rows: DrsRowData[] }) {
  return (
    <Table.Root size="sm" variant="line">
      <Table.Header>
        <Table.Row bg={BRAND_COLORS.subtleBg}>
          <Table.ColumnHeader>LPA</Table.ColumnHeader>
          <Table.ColumnHeader textAlign="end">COM</Table.ColumnHeader>
          <Table.ColumnHeader textAlign="end">NCOM</Table.ColumnHeader>
          <Table.ColumnHeader textAlign="end">Others</Table.ColumnHeader>
          <Table.ColumnHeader textAlign="end">CBI</Table.ColumnHeader>
          <Table.ColumnHeader textAlign="end">TE</Table.ColumnHeader>
          <Table.ColumnHeader textAlign="end">BC</Table.ColumnHeader>
          <Table.ColumnHeader textAlign="end">Net</Table.ColumnHeader>
        </Table.Row>
      </Table.Header>
      <Table.Body>
        {rows.map((row) => (
          <Table.Row key={`${row.LPANo}-${row.SI}`}>
            <Table.Cell fontWeight="medium">{row.LPANo}</Table.Cell>
            <Table.Cell textAlign="end">{row.GrossCom}</Table.Cell>
            <Table.Cell textAlign="end">{row.ncom}</Table.Cell>
            <Table.Cell textAlign="end">{row.others}</Table.Cell>
            <Table.Cell textAlign="end">{row.ComDue}</Table.Cell>
            <Table.Cell textAlign="end">{row.TEPCV}</Table.Cell>
            <Table.Cell textAlign="end">{row.COMPCV}</Table.Cell>
            <Table.Cell textAlign="end" fontWeight="semibold">
              {row.net}
            </Table.Cell>
          </Table.Row>
        ))}
      </Table.Body>
    </Table.Root>
  );
}

function MobilePaymentCards({
  rows,
  activeTab,
}: {
  rows: DrsRowData[];
  activeTab: PaymentTab;
}) {
  return (
    <Flex display={{ base: "flex", md: "none" }} direction="column">
      {rows.map((row) => (
        <Box
          key={`${row.LPANo}-${row.SI}`}
          px={STANDARD_SPACING.sm}
          py={STANDARD_SPACING.sm}
          borderTopWidth="1px"
          borderColor={BRAND_COLORS.neutralBorder}
          bg={BRAND_COLORS.white}
        >
          <Flex
            justify="space-between"
            align="flex-start"
            gap={STANDARD_SPACING.xs}
          >
            <Box minW={0} flex="1">
              <Text
                fontSize={COMPACT_FONT_SIZES.body}
                fontWeight="semibold"
                color={BRAND_COLORS.neutralText}
                lineClamp="1"
              >
                {row.LPANo}
              </Text>
              <Text
                mt="1"
                fontSize={COMPACT_FONT_SIZES.body}
                color={BRAND_COLORS.neutralText}
                lineClamp="2"
              >
                {row.name}
              </Text>
            </Box>
            {activeTab === "breakdown" ? (
              <Badge
                flexShrink={0}
                colorPalette="green"
                variant="subtle"
                px="2"
                py="1"
              >
                Net {formatCurrency(row.net ?? 0)}
              </Badge>
            ) : (
              <Badge
                flexShrink={0}
                colorPalette="green"
                variant="subtle"
                px="2"
                py="1"
              >
                Inst. #{row.InstNo}
              </Badge>
            )}
          </Flex>

          <Box
            mt={STANDARD_SPACING.xs}
            p={STANDARD_SPACING.xs}
            borderWidth="1px"
            borderColor={BRAND_COLORS.neutralBorder}
            borderRadius={STANDARD_RADIUS.md}
            bg={STANDARD_COLOR_TOKENS.brand.subtleBg}
          >
            {activeTab === "records" ? (
              <Flex direction="column" gap="1">
                <MobileMetricRow label="Installment" value={`#${row.InstNo}`} />
                <MobileMetricRow
                  label="SI date"
                  value={row.SIDate}
                  withDivider
                />
                <MobileMetricRow label="SI no." value={row.SI} withDivider />
                <MobileMetricRow
                  label="Pay class"
                  value={row.PayClass}
                  withDivider
                />
                <MobileMetricRow
                  label="Amount"
                  value={formatCurrency(row.GrossCom ?? 0)}
                  accent
                  withDivider
                />
              </Flex>
            ) : (
              <Flex direction="column" gap="1">
                <MobileMetricRow
                  label="COM"
                  value={formatMetricValue(row.GrossCom)}
                />
                <MobileMetricRow
                  label="NCOM"
                  value={formatMetricValue(row.ncom)}
                  withDivider
                />
                <MobileMetricRow
                  label="Others"
                  value={formatMetricValue(row.others)}
                  withDivider
                />
                <MobileMetricRow
                  label="CBI"
                  value={formatMetricValue(row.ComDue)}
                  withDivider
                />
                <MobileMetricRow
                  label="TE"
                  value={formatMetricValue(row.TEPCV)}
                  withDivider
                />
                <MobileMetricRow
                  label="BC"
                  value={formatMetricValue(row.COMPCV)}
                  withDivider
                />
                <MobileMetricRow
                  label="Net"
                  value={formatCurrency(row.net ?? 0)}
                  accent
                  withDivider
                />
              </Flex>
            )}
          </Box>
        </Box>
      ))}
    </Flex>
  );
}

export default function ViewDrs() {
  const router = useRouter();
  const { messageBox } = useMessageDialog();
  const { rows, totals } = DrsFunction(samplePayments);
  const [items, setItems] = useState(drsItems);
  const [selectedId, setSelectedId] = useState(drsItems[0]?.id ?? "");
  const [activeTab, setActiveTab] = useState<PaymentTab>("breakdown");
  const [currentPage, setCurrentPage] = useState(1);

  const queuedDrsItems = useMemo(
    () => [...items].sort((a, b) => Number(a.id) - Number(b.id)),
    [items],
  );
  const newestDrsItems = useMemo(
    () => [...items].sort((a, b) => Number(b.id) - Number(a.id)),
    [items],
  );
  const nextRequiredDrs = queuedDrsItems[0];
  const latestDeletableDrs = newestDrsItems[0];
  const selectedItem = useMemo(
    () => items.find((item) => item.id === selectedId),
    [items, selectedId],
  );
  const selectedQueuePosition =
    queuedDrsItems.findIndex((item) => item.id === selectedId) + 1;
  const selectedIsNext = selectedItem?.id === nextRequiredDrs?.id;
  const selectedCanDelete = selectedItem?.id === latestDeletableDrs?.id;
  const totalPages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const pagedRows = rows.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );
  const lockedCount = Math.max(items.length - 1, 0);

  const breadCrumb = [
    { label: "Home" },
    { label: "Payment" },
    { label: "Digital Remittance Slip Queue" },
  ];

  const handleDelete = async (item: DepositHdr) => {
    if (item.id !== latestDeletableDrs?.id) {
      toast.error(
        `${item.name} cannot be deleted yet. Delete ${latestDeletableDrs?.name} first.`,
      );
      return;
    }

    const confirmed = await messageBox({
      title: "CONFIRMATION",
      message: "Do you want to delete DRS?",
      confirmText: "Delete",
      cancelText: "Cancel",
      variant: "confirmation",
    });

    if (!confirmed) return;

    setItems((previousItems) =>
      previousItems.filter((drs) => drs.id !== item.id),
    );

    if (selectedId === item.id) {
      setSelectedId("");
    }

    messageBox({
      title: "SUCCESS",
      message: "DRS successfully deleted.",
      confirmText: "OK",
      variant: "success",
    });

    toast.success(`Deleted ${item.name}`);
  };

  const handleAddDisbursement = () => {
    const selected = items.find((item) => item.id === selectedId);

    sessionStorage.setItem("selectedDRS", JSON.stringify(selected));
    router.push("/disbursement/comte");
  };

  const handleEncodeDeposit = () => {
    const selected = items.find((item) => item.id === selectedId);

    if (!selected) return;

    if (selected.id !== nextRequiredDrs?.id) {
      toast.error(
        `Please encode the first created DRS: ${nextRequiredDrs?.name}`,
      );
      return;
    }

    sessionStorage.setItem("selectedDRS", JSON.stringify(selected));
    router.push("/payment/encodevalidated-deposit");
  };

  return (
    <Page breadcrumbItems={breadCrumb} title="Digital Remittance Slip">
      <Flex direction="column" gap={{ base: STANDARD_SPACING.sm, md: "20px" }}>
        <MobileQueueSummary
          nextRequiredDrs={nextRequiredDrs}
          latestDeletableDrs={latestDeletableDrs}
          queueDepth={items.length}
          lockedCount={lockedCount}
          paymentCount={samplePayments.length}
        />

        <Grid
          display={{ base: "none", md: "grid" }}
          templateColumns={{
            md: "repeat(2, minmax(0, 1fr))",
            xl: "repeat(4, minmax(0, 1fr))",
          }}
          gap={STANDARD_SPACING.sm}
        >
          <SummaryTile
            label="Next to encode"
            value={getShortDrsName(nextRequiredDrs?.name)}
            helper={nextRequiredDrs ? "Active now" : "Queue is empty"}
            tone="green"
          />
          <SummaryTile
            label="Queue depth"
            value={String(items.length)}
            helper={`${lockedCount} locked`}
          />
          <SummaryTile
            label="Total payments"
            value={String(samplePayments.length)}
            helper="Across the selected DRS"
          />
          <SummaryTile
            label="Deletable"
            value={getShortDrsName(latestDeletableDrs?.name)}
            helper="Newest first"
            tone="orange"
          />
        </Grid>

        <Grid
          templateColumns={{
            base: "minmax(0, 1fr)",
            lg: "minmax(310px, 0.36fr) minmax(0, 1fr)",
            xl: "minmax(360px, 0.38fr) minmax(0, 1fr)",
          }}
          gap={{ base: STANDARD_SPACING.sm, lg: STANDARD_SPACING.md }}
          alignItems="start"
        >
          <Box
            overflow="hidden"
            borderWidth="1px"
            borderColor={BRAND_COLORS.neutralBorder}
            borderRadius={STANDARD_RADIUS.lg}
            bg={BRAND_COLORS.white}
            boxShadow={STANDARD_CARD_ELEVATION_TOKENS.default.shadow}
          >
            <Flex
              align="center"
              justify="space-between"
              gap="3"
              px={STANDARD_SPACING.sm}
              py={STANDARD_SPACING.xs}
            >
              <Flex align="center" gap="2" minW={0}>
                <Text
                  fontSize={COMPACT_FONT_SIZES.emphasis}
                  fontWeight="semibold"
                >
                  Queue
                </Text>
                <LuArrowRight color={BRAND_COLORS.primaryGreen} />
                <Text fontSize={COMPACT_FONT_SIZES.caption} color="gray.600">
                  oldest to newest
                </Text>
              </Flex>
              <Text
                flexShrink={0}
                fontSize={COMPACT_FONT_SIZES.caption}
                color="gray.600"
              >
                {items.length} records
              </Text>
            </Flex>

            <Separator />

            <Flex display={{ base: "flex", md: "none" }} direction="column">
              {queuedDrsItems.map((item, index) => {
                const isNext = item.id === nextRequiredDrs?.id;
                const canDelete = item.id === latestDeletableDrs?.id;
                const isSelected = item.id === selectedId;

                return (
                  <MobileQueueCard
                    key={item.id}
                    item={item}
                    index={index}
                    isNext={isNext}
                    canDelete={canDelete}
                    isSelected={isSelected}
                    paymentCount={samplePayments.length}
                    onSelect={() => setSelectedId(item.id)}
                    onDelete={() => handleDelete(item)}
                  />
                );
              })}
            </Flex>

            <Flex display={{ base: "none", md: "flex" }} direction="column">
              {queuedDrsItems.map((item, index) => {
                const isNext = item.id === nextRequiredDrs?.id;
                const canDelete = item.id === latestDeletableDrs?.id;
                const isSelected = item.id === selectedId;

                return (
                  <Flex
                    key={item.id}
                    role="button"
                    tabIndex={0}
                    align="center"
                    cursor="pointer"
                    gap="2"
                    minH={{
                      base:
                        isNext || canDelete
                          ? `calc(${STANDARD_SPACING.section} + ${STANDARD_SPACING.xs})`
                          : STANDARD_SPACING.section,
                      md: "84px",
                    }}
                    px={STANDARD_SPACING.sm}
                    py={STANDARD_SPACING.xs}
                    textAlign="left"
                    borderBottomWidth="1px"
                    borderLeftWidth={isNext ? "3px" : "0"}
                    borderColor={BRAND_COLORS.neutralBorder}
                    borderLeftColor={
                      isNext ? BRAND_COLORS.primaryGreen : "transparent"
                    }
                    bg={
                      isNext || isSelected
                        ? BRAND_COLORS.successBg
                        : BRAND_COLORS.white
                    }
                    opacity={!isNext && !isSelected ? 0.68 : 1}
                    transition={`background ${STANDARD_TRANSITIONS.hover}`}
                    _hover={{ bg: BRAND_COLORS.subtleBg }}
                    onClick={() => setSelectedId(item.id)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        setSelectedId(item.id);
                      }
                    }}
                  >
                    <QueuePosition index={index} isNext={isNext} />
                    <Box minW={0} flex="1">
                      <Text
                        color={
                          isNext
                            ? BRAND_COLORS.darkGreen
                            : BRAND_COLORS.neutralText
                        }
                        fontSize={COMPACT_FONT_SIZES.body}
                        fontWeight={isNext ? "semibold" : "medium"}
                        truncate
                      >
                        {getShortDrsName(item.name)}
                      </Text>
                      <Text
                        mt="1"
                        display={{
                          base: isNext ? "block" : "none",
                          md: "block",
                        }}
                        fontSize={COMPACT_FONT_SIZES.caption}
                        color="gray.600"
                      >
                        {samplePayments.length} payments
                      </Text>
                    </Box>
                    <Flex
                      direction="column"
                      align="flex-end"
                      justify="space-between"
                      alignSelf="stretch"
                      gap="1"
                    >
                      <QueueStatus isNext={isNext} canDelete={canDelete} />
                      <Text
                        fontSize={COMPACT_FONT_SIZES.body}
                        color={BRAND_COLORS.neutralText}
                      >
                        {formatDepositAmount(item.Amount)}
                      </Text>
                      {canDelete && (
                        <Button
                          aria-label={`Delete ${item.name}`}
                          title={`Delete ${item.name}`}
                          variant="outline"
                          color={BRAND_COLORS.destructiveRed}
                          borderColor={BRAND_COLORS.destructiveRed}
                          size="xs"
                          {...STANDARD_ICON_BUTTON_STYLES.sm}
                          onClick={(event) => {
                            event.stopPropagation();
                            handleDelete(item);
                          }}
                        >
                          <LuTrash />
                        </Button>
                      )}
                    </Flex>
                  </Flex>
                );
              })}
            </Flex>

            {items.length === 0 && (
              <Box p={STANDARD_SPACING.md} textAlign="center">
                <Text fontWeight="semibold">No DRS in queue</Text>
                <Text mt="1" fontSize="sm" color="gray.600">
                  There are no digital remittance slips to process.
                </Text>
              </Box>
            )}

            <Box px={STANDARD_SPACING.sm} py="2" bg={BRAND_COLORS.subtleBg}>
              <Flex
                display={{ base: "flex", md: "none" }}
                align="center"
                gap="2"
                color={BRAND_COLORS.darkGreen}
              >
                <Text fontSize={COMPACT_FONT_SIZES.caption}>
                  FIFO: Encode oldest first. Delete newest only.
                </Text>
              </Flex>
              <Box display={{ base: "none", md: "block" }}>
                <Flex align="center" gap="2" color={BRAND_COLORS.darkGreen}>
                  <LuCircleCheck />
                  <Text fontSize={COMPACT_FONT_SIZES.caption}>
                    Encode oldest first (FIFO)
                  </Text>
                </Flex>
                <Flex
                  mt="2"
                  align="center"
                  gap="2"
                  color={BRAND_COLORS.warningText}
                >
                  <LuTrash />
                  <Text fontSize={COMPACT_FONT_SIZES.caption}>
                    Delete newest first only
                  </Text>
                </Flex>
              </Box>
            </Box>
          </Box>

          <Box
            minW={0}
            overflow="hidden"
            borderWidth="1px"
            borderColor={BRAND_COLORS.neutralBorder}
            borderRadius={STANDARD_RADIUS.lg}
            bg={BRAND_COLORS.white}
            boxShadow={STANDARD_CARD_ELEVATION_TOKENS.default.shadow}
          >
            <Text
              display={{ base: "block", md: "none" }}
              px={STANDARD_SPACING.sm}
              pt={STANDARD_SPACING.sm}
              fontSize={COMPACT_FONT_SIZES.body}
              fontWeight="medium"
              color="gray.600"
            >
              Selected record
            </Text>
            {!selectedItem ? (
              <Box p={STANDARD_SPACING.sm}>
                <Text
                  fontSize={COMPACT_FONT_SIZES.emphasis}
                  fontWeight="semibold"
                >
                  No DRS selected
                </Text>
                <Text
                  mt="1"
                  fontSize={COMPACT_FONT_SIZES.body}
                  color="gray.600"
                >
                  Select a DRS from the queue to view its details.
                </Text>
              </Box>
            ) : (
              <>
                <Flex
                  direction={{ base: "column", md: "row" }}
                  align={{ base: "flex-start", md: "center" }}
                  justify="space-between"
                  gap="3"
                  px={STANDARD_SPACING.sm}
                  py="3"
                >
                  <Box minW={0}>
                    <Text
                      fontSize={{ base: COMPACT_FONT_SIZES.emphasis, md: "lg" }}
                      fontWeight="semibold"
                      lineHeight="1.2"
                      color={BRAND_COLORS.black}
                      wordBreak="break-word"
                    >
                      {selectedItem.name}
                    </Text>
                    <Flex
                      display={{ base: "flex", md: "none" }}
                      mt="2"
                      gap="2"
                      wrap="wrap"
                    >
                      <Badge colorPalette={selectedIsNext ? "green" : "gray"}>
                        {selectedIsNext ? "To encode" : "Locked"}
                      </Badge>
                      <Badge colorPalette="green" variant="subtle">
                        Queue #{selectedQueuePosition}
                      </Badge>
                      {selectedCanDelete && (
                        <Badge colorPalette="orange" variant="subtle">
                          Newest
                        </Badge>
                      )}
                    </Flex>
                    <Text
                      mt="1"
                      display={{ base: "none", md: "block" }}
                      fontSize={COMPACT_FONT_SIZES.caption}
                      color="gray.600"
                    >
                      Deposit date: {selectedItem.DepositDateTime || "Pending"}
                      {" | "}Deposited by: {selectedItem.DepositedBy || "-"}
                      {" | "}Account: {selectedItem.AccountNo}
                      {" | "}
                      {selectedItem.BankBranch}
                      {" | "}Code {selectedItem.BankCode}
                    </Text>
                  </Box>
                  <Badge
                    display={{ base: "none", md: "inline-flex" }}
                    flexShrink={0}
                    colorPalette={selectedIsNext ? "green" : "gray"}
                    variant="subtle"
                    px="3"
                    py="1"
                    borderRadius={STANDARD_RADIUS.full}
                  >
                    {selectedIsNext ? "Active" : "Locked"} | Queue #
                    {selectedQueuePosition}
                  </Badge>
                </Flex>

                <Grid
                  display={{ base: "grid", md: "none" }}
                  px={STANDARD_SPACING.sm}
                  pb={STANDARD_SPACING.sm}
                  templateColumns="minmax(0, 1fr)"
                  gap="0"
                >
                  <MobileDetailItem
                    label="Deposit date"
                    value={selectedItem.DepositDateTime || "Pending"}
                  />
                  <MobileDetailItem
                    label="Deposited by"
                    value={selectedItem.DepositedBy || "-"}
                  />
                  <MobileDetailItem
                    label="Account"
                    value={selectedItem.AccountNo}
                  />
                  <MobileDetailItem
                    label="Branch"
                    value={selectedItem.BankBranch}
                  />
                  <MobileDetailItem
                    label="Code"
                    value={selectedItem.BankCode}
                  />
                  <MobileDetailItem
                    label="Status"
                    value={selectedIsNext ? "To encode" : "Locked"}
                  />
                  <MobileDetailItem
                    label="Queue number"
                    value={`#${selectedQueuePosition}`}
                  />
                </Grid>

                <Separator />

                <Flex
                  align="flex-start"
                  gap="2"
                  px={STANDARD_SPACING.sm}
                  py="2"
                  bg={
                    selectedIsNext
                      ? BRAND_COLORS.successBg
                      : BRAND_COLORS.warningBg
                  }
                  color={
                    selectedIsNext
                      ? BRAND_COLORS.darkGreen
                      : BRAND_COLORS.warningText
                  }
                >
                  <Box pt="1">
                    {selectedIsNext ? <LuCircleCheck /> : <LuLock />}
                  </Box>
                  <Text fontSize={COMPACT_FONT_SIZES.body}>
                    {selectedIsNext
                      ? "Oldest unprocessed DRS. Encode its deposit to unlock the next record."
                      : `This DRS is locked for encoding. Encode ${nextRequiredDrs?.name} first.`}
                  </Text>
                </Flex>

                <Box>
                  <Grid
                    display={{ base: "grid", md: "none" }}
                    templateColumns="repeat(2, minmax(0, 1fr))"
                    gap={STANDARD_SPACING.xs}
                    px={STANDARD_SPACING.sm}
                    py={STANDARD_SPACING.xs}
                  >
                    <Metric
                      label="Payments"
                      value={String(samplePayments.length)}
                    />
                    <Metric
                      label="Gross total"
                      value={formatCurrency(totals.GrossCom)}
                    />
                    <Metric
                      label="Commission"
                      value={formatCurrency(totals.ComDue)}
                    />
                    <Metric
                      label="Net"
                      value={formatCurrency(totals.net)}
                      accent
                    />
                  </Grid>
                  <Grid
                    display={{ base: "none", md: "grid" }}
                    minW="620px"
                    templateColumns="repeat(4, minmax(0, 1fr))"
                    gap={STANDARD_SPACING.xs}
                    p={STANDARD_SPACING.xs}
                  >
                    <Metric
                      label="Payments"
                      value={String(samplePayments.length)}
                    />
                    <Metric
                      label="Gross total"
                      value={formatCurrency(totals.GrossCom)}
                    />
                    <Metric
                      label="Commission"
                      value={formatCurrency(totals.ComDue)}
                    />
                    <Metric
                      label="Net"
                      value={formatCurrency(totals.net)}
                      accent
                    />
                  </Grid>
                </Box>

                <Separator />

                <Flex
                  justify={{ base: "stretch", md: "center" }}
                  overflowX={{ base: "visible", md: "auto" }}
                  width="full"
                  gap={{ base: STANDARD_SPACING.xs, md: 0 }}
                  px={{ base: STANDARD_SPACING.sm, md: 0 }}
                  my={1}
                >
                  <TabButton
                    isActive={activeTab === "records"}
                    onClick={() => setActiveTab("records")}
                  >
                    Payment records
                  </TabButton>
                  <TabButton
                    isActive={activeTab === "breakdown"}
                    onClick={() => setActiveTab("breakdown")}
                  >
                    Financial breakdown
                  </TabButton>
                </Flex>

                <MobilePaymentCards rows={pagedRows} activeTab={activeTab} />

                <TableScrollArea
                  display={{ base: "none", md: "block" }}
                  maxH="390px"
                >
                  {activeTab === "records" ? (
                    <PaymentRecordsTable rows={pagedRows} />
                  ) : (
                    <FinancialBreakdownTable rows={pagedRows} />
                  )}
                </TableScrollArea>

                <Flex
                  direction={{ base: "column", sm: "row" }}
                  align="stretch"
                  justify="space-between"
                  gap={3}
                  px={STANDARD_SPACING.sm}
                  py={2}
                  borderTopWidth="1px"
                  borderColor={BRAND_COLORS.neutralBorder}
                  bg={BRAND_COLORS.subtleBg}
                  w="full"
                >
                  <Flex
                    align="center"
                    justify={{ base: "space-between", sm: "flex-start" }}
                    gap={3}
                    w={{ base: "full", sm: "auto" }}
                  >
                    <Button
                      aria-label="Previous page"
                      variant="outline"
                      disabled={currentPage === 1}
                      {...STANDARD_ICON_BUTTON_STYLES.sm}
                      onClick={() =>
                        setCurrentPage((page) => Math.max(1, page - 1))
                      }
                    >
                      <LuChevronLeft />
                    </Button>

                    <Text
                      fontSize={COMPACT_FONT_SIZES.caption}
                      color="gray.700"
                      textAlign="center"
                      flex="1"
                      whiteSpace="nowrap"
                    >
                      Page {currentPage} of {totalPages} | {rows.length} records
                    </Text>

                    <Button
                      aria-label="Next page"
                      variant="outline"
                      disabled={currentPage === totalPages}
                      {...STANDARD_ICON_BUTTON_STYLES.sm}
                      onClick={() =>
                        setCurrentPage((page) => Math.min(totalPages, page + 1))
                      }
                    >
                      <LuChevronRight />
                    </Button>
                  </Flex>

                  <Text
                    fontSize={COMPACT_FONT_SIZES.body}
                    fontWeight="semibold"
                    w={{ base: "full", sm: "auto" }}
                    textAlign={{ base: "left", sm: "right" }}
                  >
                    Net {formatCurrency(totals.net)}
                  </Text>
                </Flex>

                <Flex
                  direction={{ base: "column", lg: "row" }}
                  align={{ base: "stretch", lg: "center" }}
                  justify="space-between"
                  gap="3"
                  px={STANDARD_SPACING.sm}
                  py={{ base: STANDARD_SPACING.sm, md: "2" }}
                  borderWidth={{ base: "0", md: "0" }}
                  borderTopWidth="1px"
                  borderColor={BRAND_COLORS.neutralBorder}
                  borderRadius={{ base: "0", md: "0" }}
                  bg={BRAND_COLORS.white}
                  boxShadow={{ base: "none", md: "none" }}
                >
                  <Text
                    display={{ base: "block", lg: "block" }}
                    fontSize={COMPACT_FONT_SIZES.caption}
                    color="gray.600"
                    minW={0}
                    flex="1"
                  >
                    Delete available for newest record only (
                    {getShortDrsName(latestDeletableDrs?.name)}).
                  </Text>
                  <Flex
                    direction={{ base: "column", lg: "row" }}
                    gap="2"
                    flexShrink={0}
                    width={{ base: "full", lg: "auto" }}
                    justify={{ base: "stretch", lg: "flex-end" }}
                  >
                    <SecondaryMdFlexButton
                      {...STANDARD_BUTTON_STYLES.md}
                      display="inline-flex"
                      width={{ base: "full", lg: "200px" }}
                      onClick={handleAddDisbursement}
                    >
                      <LuWalletCards />
                      Add Disbursement
                    </SecondaryMdFlexButton>
                    <PrimaryMdFlexButton
                      {...STANDARD_BUTTON_STYLES.md}
                      width={{ base: "full", lg: "200px" }}
                      onClick={handleEncodeDeposit}
                    >
                      <LuCreditCard />
                      Encode Deposit
                    </PrimaryMdFlexButton>
                  </Flex>
                </Flex>
              </>
            )}
          </Box>
        </Grid>
      </Flex>
    </Page>
  );
}
