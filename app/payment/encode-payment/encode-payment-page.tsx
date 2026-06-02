"use client";

import {
  Box,
  Button,
  CloseButton,
  Collapsible,
  Dialog,
  FileUpload,
  Flex,
  Grid,
  HStack,
  IconButton,
  Input,
  Portal,
  Separator,
  Spinner,
  useBreakpointValue,
} from "@chakra-ui/react";
import { useEffect, useMemo, useState } from "react";
import type { Dispatch, SetStateAction } from "react";
import { toast } from "sonner";
import {
  LuChevronDown,
  LuChevronUp,
  LuMinus,
  LuPlus,
  LuTrash2,
} from "react-icons/lu";
import {
  Body,
  CancelSolidButton,
  InputFloatingLabel,
  PrimaryMdFlexButton,
  SaveButton,
  SelectFloatingLabel,
} from "st-peter-ui";

import {
  LookupColumn,
  LookupField,
} from "@/components/common/reusable-lookup/LookUpField";
import { EmptyStateCard } from "@/components/cards/EmptyStateCard";
import { PlanholderLookupItem } from "@/app/Model/Types/global.types";
import { planholderLookup } from "@/app/Model/function/lookupFunction";
import { TblLoanHdrData } from "@/app/Model/Data/rawData";
import { EMPLOYEES } from "@/data/doc-management/documenttype";
import { Employee } from "@/data/doc-management/employeeSelector";
import { BRAND_COLORS, STANDARD_COLOR_TOKENS } from "@/lib/theme/brand-colors";
import {
  COMPACT_FONT_SIZES,
  STANDARD_BUTTON_STYLES,
  STANDARD_ICON_BUTTON_STYLES,
  STANDARD_RADIUS,
  STANDARD_SHADOWS,
  STANDARD_SPACING,
  STANDARD_TYPOGRAPHY,
} from "@/lib/theme/standard-design-tokens";

import { PaymentRecord } from "../data/payment.types";
import { PayClass, PayType } from "../data/paymentDetails";
import { computePayments } from "../utils/paymentComputation";

type Props = {
  payments: PaymentRecord[];
  setPayments: Dispatch<SetStateAction<PaymentRecord[]>>;
  onProceedToDrs: () => void;
  onPlanholderSelectedChange?: (selected: boolean) => void;
};

function SectionCard({
  title,
  action,
  children,
  floating = false,
}: {
  title?: React.ReactNode;
  action?: React.ReactNode;
  children: React.ReactNode;
  floating?: boolean;
}) {
  return (
    <Box
      bg={BRAND_COLORS.white}
      borderWidth="1px"
      borderColor={BRAND_COLORS.neutralBorder}
      borderRadius={STANDARD_RADIUS.lg}
      boxShadow={floating ? STANDARD_SHADOWS.level3 : STANDARD_SHADOWS.level1}
      overflow="hidden"
      position="relative"
      transform={
        floating ? { base: "none", xl: "translateY(-8px)" } : undefined
      }
      zIndex={floating ? 1 : undefined}
      p={1}
    >
      <Flex
        align="flex-start"
        alignItems="center"
        justify="space-between"
        direction="row"
        gap={3}
        px={{ base: STANDARD_SPACING.xs, md: STANDARD_SPACING.sm }}
        py={title ? { base: STANDARD_SPACING.xs, md: STANDARD_SPACING.sm } : 0}
        borderBottomWidth={title ? "1px" : "0"}
        borderColor={title ? BRAND_COLORS.neutralBorder : "transparent"}
        minW={0}
      >
        {title && (
          <Body
            color="gray.800"
            fontWeight="600"
            fontSize={{
              base: COMPACT_FONT_SIZES.body,
              md: COMPACT_FONT_SIZES.emphasis,
            }}
            lineHeight="1.2"
            minW={0}
          >
            {title}
          </Body>
        )}

        {action && (
          <Box
            flexShrink={0}
            textAlign="right"
            maxW={{ base: "52%", md: "none" }}
          >
            {action}
          </Box>
        )}
      </Flex>
      <Box
        px={{ base: STANDARD_SPACING.xs, md: STANDARD_SPACING.sm }}
        py={{ base: STANDARD_SPACING.xs, md: STANDARD_SPACING.sm }}
      >
        {children}
      </Box>
    </Box>
  );
}

function LabelValueRow({
  label,
  value,
  last = false,
}: {
  label: string;
  value: React.ReactNode;
  last?: boolean;
}) {
  return (
    <Flex
      justify="space-between"
      align="start"
      gap={{ base: 2, md: 3 }}
      py={{ base: 1.5, md: 2 }}
      borderBottomWidth={last ? "0" : "1px"}
      borderColor={BRAND_COLORS.neutralBorder}
      minW={0}
    >
      <Body
        color="gray.500"
        flexShrink={0}
        fontSize={COMPACT_FONT_SIZES.caption}
      >
        {label}
      </Body>
      <Body
        color="gray.800"
        fontWeight="600"
        fontSize={COMPACT_FONT_SIZES.caption}
        textAlign="right"
        minW={0}
        wordBreak="break-word"
        overflowWrap="anywhere"
      >
        {value}
      </Body>
    </Flex>
  );
}

function CompactMetric({
  label,
  value,
  accent,
  gridColumn,
}: {
  label: string;
  value: string;
  accent?: string;
  gridColumn?: { base?: string; md?: string };
}) {
  return (
    <Box
      bg={STANDARD_COLOR_TOKENS.brand.subtleGray}
      borderRadius={STANDARD_RADIUS.lg}
      px={STANDARD_SPACING.xs}
      py={STANDARD_SPACING.xs}
      minW={0}
      gridColumn={gridColumn}
    >
      <Body
        color={accent ?? "gray.900"}
        fontWeight="700"
        fontSize={{
          base: COMPACT_FONT_SIZES.body,
          md: COMPACT_FONT_SIZES.emphasis,
        }}
      >
        {value}
      </Body>
      <Body color="gray.600" mt={1} fontSize={COMPACT_FONT_SIZES.caption}>
        {label}
      </Body>
    </Box>
  );
}

function DetailTile({ label, value }: { label: string; value: string }) {
  return (
    <Box
      bg={STANDARD_COLOR_TOKENS.brand.subtleGray}
      borderRadius={STANDARD_RADIUS.lg}
      px={STANDARD_SPACING.xs}
      py={STANDARD_SPACING.xs}
      minW={0}
    >
      <Body color="gray.600" fontSize={COMPACT_FONT_SIZES.caption}>
        {label}
      </Body>
      <Body
        mt={1}
        color="gray.900"
        fontWeight="700"
        fontSize={COMPACT_FONT_SIZES.body}
      >
        {value}
      </Body>
    </Box>
  );
}

function RunningPaymentItem({
  payment,
  onDelete,
}: {
  payment: PaymentRecord;
  onDelete: () => void;
}) {
  return (
    <Flex
      justify="space-between"
      align="center"
      gap={{ base: 2, md: 3 }}
      py={STANDARD_SPACING.xs}
      borderBottomWidth="1px"
      borderColor={BRAND_COLORS.neutralBorder}
      minW={0}
    >
      <Box flex="1" minW={0}>
        <Body
          color="BRAND_COLORS.primaryGreen"
          fontWeight="600"
          fontSize={COMPACT_FONT_SIZES.body}
        >
          {payment.LPANo} - {payment.name}
        </Body>
        <Body
          color="gray.600"
          fontSize={COMPACT_FONT_SIZES.caption}
          mt={1}
          minW={0}
          wordBreak="break-word"
          overflowWrap="anywhere"
        >
          SI {payment.SI} - {payment.PayClass}
        </Body>
      </Box>

      <Body
        color="gray.900"
        fontWeight="700"
        fontSize={COMPACT_FONT_SIZES.body}
      >
        PHP {Number(payment.SIAmount || 0).toLocaleString()}
      </Body>

      <IconButton
        aria-label={`Delete ${payment.SI}`}
        variant="outline"
        borderColor="gray.300"
        color="gray.700"
        {...STANDARD_ICON_BUTTON_STYLES.sm}
        onClick={onDelete}
      >
        <LuTrash2 />
      </IconButton>
    </Flex>
  );
}

function FieldBlock({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <Box minW={0}>
      <Body
        color="gray.600"
        fontSize={COMPACT_FONT_SIZES.caption}
        mb={{ base: 1.5, md: 2 }}
        fontWeight="600"
        textTransform="uppercase"
        letterSpacing="0.03em"
      >
        {label}
      </Body>
      {children}
    </Box>
  );
}

function BreakdownRow({
  label,
  value,
  last = false,
}: {
  label: string;
  value: string;
  last?: boolean;
}) {
  return (
    <Flex
      justify="space-between"
      align="center"
      gap={2}
      py={{ base: 1, md: 1.5 }}
      borderBottomWidth={last ? "0" : "1px"}
      borderColor={BRAND_COLORS.neutralBorder}
      minW={0}
    >
      <Body color="gray.600" fontSize={COMPACT_FONT_SIZES.caption}>
        {label}
      </Body>
      <Body
        color="gray.900"
        fontWeight="600"
        fontSize={COMPACT_FONT_SIZES.caption}
        textAlign="right"
      >
        {value}
      </Body>
    </Flex>
  );
}

const formatCurrency = (value: number, minimumFractionDigits = 2) =>
  value.toLocaleString(undefined, {
    minimumFractionDigits,
    maximumFractionDigits: minimumFractionDigits,
  });

export function EncodePaymentPage({
  payments,
  setPayments,
  onProceedToDrs,
  onPlanholderSelectedChange,
}: Props) {
  const [paymentType, setPaymentType] = useState("CH");
  const [paymentClass, setPaymentClass] = useState("DC");
  const [selectPlanholder, setSelectPlanholder] =
    useState<PlanholderLookupItem | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [installmentAmount, setInstallmentAmount] = useState<number>(0);
  const [nextSI, setNextSI] = useState("00000050");
  const [selectedSIDate, setSelectedSIDate] = useState(() => {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, "0");
    const dd = String(today.getDate()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd}`;
  });
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(
    null,
  );
  const [isPlanholderExpanded, setIsPlanholderExpanded] = useState(false);
  const [showFullTaxBreakdown, setShowFullTaxBreakdown] = useState(false);

  useEffect(() => {
    onPlanholderSelectedChange?.(!!selectPlanholder);
  }, [selectPlanholder, onPlanholderSelectedChange]);

  useEffect(() => {
    if (selectPlanholder) {
      setIsPlanholderExpanded(false);
    } else {
      setIsPlanholderExpanded(true);
    }
  }, [selectPlanholder]);

  useEffect(() => {
    if (paymentClass === "CO" && payments) {
      setIsDialogOpen(true);
    }
  }, [paymentClass, payments]);

  const planDetails = selectPlanholder;

  useEffect(() => {
    const amount = planDetails?.PlanData?.PlanType?.IntsAmt;
    setInstallmentAmount(amount ? amount : 0);
  }, [planDetails]);

  const getNextInstNo = (lpaNumber: string) => {
    const lpaPayments = payments.filter(
      (payment) => payment.LPANo === lpaNumber,
    );
    if (lpaPayments.length === 0) return 1;
    const maxInst = Math.max(
      ...lpaPayments.map((payment) => Number(payment.InstNo)),
    );
    return maxInst + 1;
  };

  useEffect(() => {
    if (payments.length === 0) {
      setNextSI("00000050");
      return;
    }

    const maxSI = payments.reduce(
      (max, payment) => Math.max(max, parseInt(payment.SI, 10)),
      0,
    );
    setNextSI((maxSI + 1).toString().padStart(8, "0"));
  }, [payments]);

  const computed = useMemo(() => {
    return computePayments(payments, Number(installmentAmount || 0));
  }, [installmentAmount, payments]);

  const [isProcessing, setIsProcessing] = useState(false);
  const [chequeData, setChequeData] = useState({
    actno: "",
    accname: "",
    bankName: "",
    bankBranch: "",
    chequeNumber: "",
  });

  const mockOCR = async (_file: File) => {
    return new Promise<typeof chequeData>((resolve) => {
      setTimeout(() => {
        resolve({
          actno: "1234567890",
          accname: "JUAN DELA CRUZ",
          bankName: "BDO",
          bankBranch: "QUIAPO",
          chequeNumber: "00012345",
        });
      }, 2000);
    });
  };

  const handleFileChange = async (files: File[]) => {
    if (!files || files.length === 0) return;

    setChequeData({
      actno: "",
      accname: "",
      bankName: "",
      bankBranch: "",
      chequeNumber: "",
    });

    setIsProcessing(true);

    try {
      const result = await mockOCR(files[0]);
      setChequeData(result);
      toast.success("Cheque details extracted!");
    } catch {
      toast.error("Failed to process cheque");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDecrease = () => {
    setInstallmentAmount((prev) =>
      Math.max(
        planDetails?.PlanData.PlanType.IntsAmt ?? 0,
        prev - (planDetails?.PlanData.PlanType.IntsAmt ?? 0),
      ),
    );
  };

  const handleIncrease = () => {
    setInstallmentAmount(
      (prev) => prev + (planDetails?.PlanData.PlanType.IntsAmt ?? 0),
    );
  };

  const handleAddPayment = () => {
    if (!selectPlanholder || !planDetails) {
      toast.error("Please select Planholder");
      return;
    }

    const paymentReference =
      selectPlanholder.EntryType === "PH"
        ? selectPlanholder.LPANo
        : (selectPlanholder.LAFNo ?? "");
    const newInstNo = getNextInstNo(paymentReference);
    const newPayment: PaymentRecord = {
      LPANo:
        selectPlanholder.EntryType === "PH"
          ? selectPlanholder.LPANo
          : (selectPlanholder.LAFNo ?? ""),
      name: `${selectPlanholder.LastName} ${selectPlanholder.FirstName} ${selectPlanholder.MiddleName}`,
      SI: nextSI,
      SIDate: new Date(selectedSIDate).toLocaleDateString(),
      SIAmount: installmentAmount.toString() || "0",
      InstNo: newInstNo.toString(),
      PayClass: paymentClass,
      TEPCV: "76.00",
      TEDue: "76.00",
      COMPCV: "342.00",
      GrossCom: installmentAmount.toString() || "0",
      TaxCom: "0",
      ComDue: "950.0000",
      AuditDate: new Date().toLocaleDateString(),
      AuditUser: "System",
      EditDate: "",
      EditUser: "",
    };

    setPayments((prev) => [newPayment, ...prev]);
    toast.success(`Payment added! SI: ${nextSI}, InstNo: ${newInstNo}`);
  };

  const getEntryBadge = (type: PlanholderLookupItem["EntryType"]) => {
    switch (type) {
      case "LOAN":
        return { label: "LOAN", color: BRAND_COLORS.darkGreen };
      case "PH":
        return { label: "PLAN", color: BRAND_COLORS.primaryGreen };
      default:
        return { label: "UNKNOWN", color: BRAND_COLORS.grey };
    }
  };

  const Badge = ({ label, color }: { label: string; color: string }) => (
    <span
      style={{
        padding: "2px 8px",
        borderRadius: STANDARD_RADIUS.full,
        fontSize: 11,
        fontWeight: 600,
        backgroundColor: color,
        marginRight: 6,
        color: BRAND_COLORS.white,
      }}
    >
      {label}
    </span>
  );

  const searchHeader: LookupColumn<PlanholderLookupItem>[] = [
    {
      key: "LAFNo",
      header: "LPA / LAF Number",
      render: (_, row) => {
        const badge = getEntryBadge(row.EntryType);
        const refNo = row.EntryType === "LOAN" ? row.LAFNo : row.LPANo;
        return (
          <div style={{ display: "flex", alignItems: "center" }}>
            <Badge label={badge.label} color={badge.color} />
            <span>{refNo}</span>
          </div>
        );
      },
    },
    { key: "FirstName", header: "First Name" },
    { key: "LastName", header: "Last Name" },
    { key: "MiddleName", header: "Middle Name" },
  ];

  const employeeColumns: LookupColumn<Employee>[] = [
    { key: "id", header: "Employee ID" },
    { key: "name", header: "Name" },
    { key: "branch", header: "Branch" },
  ];

  const entryReference =
    selectPlanholder?.EntryType === "PH"
      ? selectPlanholder.LPANo
      : (selectPlanholder?.LAFNo ?? "");

  const planholderName = selectPlanholder
    ? `${selectPlanholder.LastName}, ${selectPlanholder.FirstName} ${selectPlanholder.MiddleName}`.trim()
    : "";

  const dueDate =
    selectPlanholder?.EntryType === "PH" &&
    selectPlanholder.Planholders?.[0]?.DueDate
      ? new Date(
          String(selectPlanholder.Planholders[0].DueDate),
        ).toLocaleDateString()
      : "-";

  const effectivityDate =
    selectPlanholder?.EntryType === "PH" &&
    selectPlanholder.Planholders?.[0]?.EffectivityDate
      ? new Date(
          String(selectPlanholder.Planholders[0].EffectivityDate),
        ).toLocaleDateString()
      : "-";

  const totalEncodedAmount = payments.reduce(
    (sum, payment) => sum + Number(payment.SIAmount || 0),
    0,
  );

  const currentInstallmentNo =
    selectPlanholder && entryReference ? getNextInstNo(entryReference) : null;

  const clearPayments = () => {
    setPayments([]);
    toast.success("Deleted All");
  };

  const isTaxBreakdownAlwaysOpen = useBreakpointValue({
    base: false,
    md: true,
  });

  const isFullTaxBreakdownOpen =
    isTaxBreakdownAlwaysOpen || showFullTaxBreakdown;

  return (
    <Box mx="auto" maxW="full">
      <Grid
        templateColumns={{
          base: "1fr",
          xl: "minmax(0, 1.02fr) minmax(360px, 0.98fr)",
        }}
        gap={{ base: STANDARD_SPACING.xs, md: STANDARD_SPACING.sm }}
        alignItems="start"
      >
        <Box minW={0} gridColumn={{ xl: 1 }} order={{ base: 1, xl: 1 }}>
          <SectionCard>
            <FieldBlock label="Agent (Collector)">
              <Box mb={STANDARD_SPACING.sm}>
                <LookupField<Employee>
                  label=""
                  placeholder="Search by agent name or sales force ID..."
                  modalTitle="Search Employee"
                  columns={employeeColumns}
                  dataSource={EMPLOYEES}
                  searchKeys={["id", "name", "branch"]}
                  onSelect={setSelectedEmployee}
                  renderDisplay={(employee) =>
                    `${employee.name} (${employee.id})`
                  }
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
            </FieldBlock>

            <Separator mb={STANDARD_SPACING.sm} />

            <Box mb={STANDARD_SPACING.sm}>
              <LookupField<PlanholderLookupItem>
                label=""
                placeholder="Search by name, LPA#, or LAF#..."
                modalTitle="Search Planholder"
                columns={searchHeader}
                dataSource={planholderLookup}
                searchKeys={[
                  "LPANo",
                  "LAFNo",
                  "FirstName",
                  "LastName",
                  "MiddleName",
                ]}
                onSelect={setSelectPlanholder}
                renderDisplay={(item) => {
                  if (item.EntryType === "LOAN") {
                    return `LOAN: ${item.LAFNo} - ${item.FirstName} ${item.LastName}`;
                  }

                  return `PLAN: ${item.LPANo} - ${item.FirstName} ${item.LastName}`;
                }}
                value={selectPlanholder}
                mobileItemConfig={{
                  primaryText: (item) =>
                    `${item.LastName}, ${item.FirstName} ${item.MiddleName ?? ""}`.trim(),
                  secondaryText: (item) =>
                    item.OrgUnit?.OrgUnitDescription ?? "No branch",
                  badge: {
                    getText: (item) =>
                      item.EntryType === "PH" ? "PLAN" : "LOAN",
                    getBg: (item) =>
                      item.EntryType === "PH"
                        ? BRAND_COLORS.successBg
                        : BRAND_COLORS.warningBg,
                    getColor: (item) =>
                      item.EntryType === "PH"
                        ? BRAND_COLORS.darkGreen
                        : BRAND_COLORS.warningText,
                  },
                  metaText: (item) =>
                    item.EntryType === "PH" ? item.LPANo : item.LAFNo,
                  avatar: {
                    getText: (item) =>
                      `${item.FirstName?.[0] ?? ""}${item.LastName?.[0] ?? ""}`.toUpperCase(),
                    getBg: (item) =>
                      item.EntryType === "PH"
                        ? BRAND_COLORS.successBg
                        : BRAND_COLORS.warningBg,
                    getColor: (item) =>
                      item.EntryType === "PH"
                        ? BRAND_COLORS.darkGreen
                        : BRAND_COLORS.warningText,
                  },
                }}
              />
            </Box>

            {!selectPlanholder ? (
              <EmptyStateCard
                title="No planholder selected"
                description="Search and select a planholder before encoding payments."
              />
            ) : (
              <Box
                bg={STANDARD_COLOR_TOKENS.brand.subtleBg}
                borderRadius={STANDARD_RADIUS.lg}
                borderWidth="1px"
                borderColor={BRAND_COLORS.neutralBorder}
                p={STANDARD_SPACING.sm}
              >
                <Flex
                  justify="space-between"
                  align="flex-start"
                  direction={{ base: "column", md: "row" }}
                  gap={{ base: 3, md: 4 }}
                  minW={0}
                  w="full"
                >
                  {/* Left content */}
                  <Box flex="1" minW={0}>
                    <Body
                      color="gray.900"
                      fontWeight="700"
                      fontSize={{
                        base: COMPACT_FONT_SIZES.body,
                        md: COMPACT_FONT_SIZES.emphasis,
                      }}
                      lineHeight="1.2"
                      minW={0}
                      wordBreak="break-word"
                      overflowWrap="anywhere"
                    >
                      {planholderName}
                    </Body>

                    <HStack
                      mt={2}
                      gap={2}
                      wrap="wrap"
                      align="center"
                      color="gray.700"
                      lineHeight="1.2"
                    >
                      <Body
                        color={STANDARD_COLOR_TOKENS.brand.darkGreen}
                        fontWeight="600"
                        whiteSpace="nowrap"
                        fontSize={COMPACT_FONT_SIZES.caption}
                      >
                        {entryReference}
                      </Body>

                      <Body
                        color="gray.400"
                        aria-hidden="true"
                        fontSize={COMPACT_FONT_SIZES.caption}
                      >
                        /
                      </Body>

                      <Body
                        color="gray.700"
                        minW={0}
                        wordBreak="break-word"
                        overflowWrap="anywhere"
                        fontSize={COMPACT_FONT_SIZES.caption}
                      >
                        {
                          selectPlanholder.PlanData.PlanCatalog
                            .CatalogDescription
                        }
                      </Body>

                      <Body
                        color="gray.400"
                        aria-hidden="true"
                        fontSize={COMPACT_FONT_SIZES.caption}
                      >
                        /
                      </Body>

                      <Body
                        color="gray.700"
                        minW={0}
                        wordBreak="break-word"
                        overflowWrap="anywhere"
                        fontSize={COMPACT_FONT_SIZES.caption}
                      >
                        {selectPlanholder.OrgUnit.OrgUnitDescription}
                      </Body>
                    </HStack>
                  </Box>

                  {/* Right content */}
                  <Flex
                    align="center"
                    justify={{ base: "space-between", md: "flex-end" }}
                    direction={{ base: "row", md: "column" }}
                    flexShrink={0}
                    minW={{ base: "full", md: "auto" }}
                    w={{ base: "full", md: "auto" }}
                  >
                    {/* Due label + value */}
                    <Flex align="center" gap={2} minW={0}>
                      <Body
                        color="gray.500"
                        fontSize={COMPACT_FONT_SIZES.caption}
                        lineHeight="1.2"
                        whiteSpace="nowrap"
                      >
                        Due:
                      </Body>

                      <Body
                        color="gray.900"
                        fontWeight="700"
                        fontSize={COMPACT_FONT_SIZES.body}
                        lineHeight="1.2"
                        whiteSpace="nowrap"
                      >
                        {dueDate}
                      </Body>
                    </Flex>

                    {/* Show details button */}
                    <Button
                      variant="ghost"
                      color="gray.700"
                      fontSize={COMPACT_FONT_SIZES.caption}
                      size="sm"
                      px={0}
                      h="auto"
                      minH="auto"
                      minW="auto"
                      display="inline-flex"
                      alignItems="center"
                      justifyContent="flex-end"
                      fontWeight="500"
                      textTransform="uppercase"
                      whiteSpace="nowrap"
                      onClick={() => setIsPlanholderExpanded((prev) => !prev)}
                    >
                      {isPlanholderExpanded ? (
                        <LuChevronUp />
                      ) : (
                        <LuChevronDown />
                      )}
                      {isPlanholderExpanded ? "Hide details" : "Show details"}
                    </Button>
                  </Flex>
                </Flex>

                <Collapsible.Root open={isPlanholderExpanded}>
                  <Collapsible.Content>
                    <Grid
                      templateColumns={{
                        base: "1fr",
                        md: "repeat(2, minmax(0, 1fr))",
                      }}
                      gap={{ base: 0, md: STANDARD_SPACING.sm }}
                      mt={STANDARD_SPACING.sm}
                    >
                      <Box minW={0}>
                        <LabelValueRow
                          label="Effectivity"
                          value={effectivityDate}
                        />
                        <LabelValueRow
                          label="Branch"
                          value={selectPlanholder.OrgUnit.OrgUnitDescription}
                          last
                        />
                      </Box>
                      <Box minW={0}>
                        <LabelValueRow
                          label="Agent 1"
                          value={selectPlanholder.FirstName || "-"}
                        />
                        <LabelValueRow
                          label="Agent 2"
                          value={selectPlanholder.LastName || "-"}
                          last
                        />
                      </Box>
                    </Grid>
                  </Collapsible.Content>
                </Collapsible.Root>
              </Box>
            )}
          </SectionCard>
        </Box>

        <Box
          minW={0}
          gridColumn={{ xl: 2 }}
          gridRow={{ xl: "1 / 3" }}
          order={{ base: 3, xl: 2 }}
          alignSelf="start"
          position={{ base: "static", xl: "sticky" }}
          top={{ xl: STANDARD_SPACING.sm }}
          zIndex={{ xl: 1 }}
        >
          <SectionCard
            title="Encoded payments"
            floating
            action={
              <HStack
                justify="space-between"
                w={{ base: "full", md: "auto" }}
                gap={3}
              >
                <Box
                  px={{ base: 2, md: 3 }}
                  py={1}
                  borderRadius={STANDARD_RADIUS.full}
                  bg={BRAND_COLORS.darkGreen}
                  color="white"
                  fontWeight="600"
                  fontSize={COMPACT_FONT_SIZES.caption}
                >
                  {payments.length} added
                </Box>

                <Button
                  variant="ghost"
                  color={BRAND_COLORS.destructiveRed}
                  fontSize={COMPACT_FONT_SIZES.caption}
                  size="sm"
                  onClick={clearPayments}
                  disabled={payments.length === 0}
                >
                  Clear all
                </Button>
              </HStack>
            }
          >
            <Flex
              direction="column"
              gap={{ base: STANDARD_SPACING.xs, md: STANDARD_SPACING.sm }}
            >
              {payments.length === 0 ? (
                <EmptyStateCard
                  title="No encoded payments yet"
                  description="Add a payment from the form and it will appear here immediately."
                  minH={{ base: "160px", md: "260px" }}
                />
              ) : (
                <Box
                  borderWidth="1px"
                  borderColor={BRAND_COLORS.neutralBorder}
                  borderRadius={STANDARD_RADIUS.lg}
                  px={{ base: STANDARD_SPACING.xs, md: STANDARD_SPACING.sm }}
                  py={2}
                >
                  <Box
                    maxH={{
                      base: "240px",
                      xl: "calc(100vh - 360px)",
                    }}
                    overflowY="auto"
                    pr={{ xl: 2 }}
                  >
                    {payments.map((payment) => (
                      <RunningPaymentItem
                        key={payment.SI}
                        payment={payment}
                        onDelete={() => {
                          setPayments((prev) =>
                            prev.filter((item) => item.SI !== payment.SI),
                          );
                          toast.success(`Deleted ${payment.SI}`);
                        }}
                      />
                    ))}
                  </Box>

                  <Flex
                    justify="space-between"
                    align="center"
                    gap={3}
                    pt={{ base: 3, md: 4 }}
                    borderTopWidth="1px"
                    borderColor={BRAND_COLORS.neutralBorder}
                  >
                    <Body
                      color="gray.700"
                      fontWeight="600"
                      fontSize={COMPACT_FONT_SIZES.body}
                    >
                      Total
                    </Body>
                    <Body
                      color="gray.900"
                      fontWeight="700"
                      fontSize={COMPACT_FONT_SIZES.emphasis}
                    >
                      PHP {totalEncodedAmount.toLocaleString()}
                    </Body>
                  </Flex>
                </Box>
              )}

              <Button
                variant="outline"
                h="40px"
                borderRadius={STANDARD_RADIUS.lg}
                borderColor={BRAND_COLORS.neutralBorder}
                fontSize={COMPACT_FONT_SIZES.body}
                fontWeight="500"
                onClick={onProceedToDrs}
                disabled={payments.length === 0}
              >
                Proceed to prepare DRS
              </Button>
            </Flex>
          </SectionCard>
        </Box>

        <Box minW={0} gridColumn={{ xl: 1 }} order={{ base: 2, xl: 2 }}>
          <SectionCard
            title="Payment details"
            action={
              <Box textAlign={{ base: "left", md: "right" }}>
                <Body color="gray.600" fontSize={COMPACT_FONT_SIZES.caption}>
                  {currentInstallmentNo
                    ? `Installment #${currentInstallmentNo}`
                    : "Ready to encode"}
                </Body>
                {selectedEmployee && (
                  <Body
                    color="gray.900"
                    fontWeight="600"
                    fontSize={COMPACT_FONT_SIZES.body}
                  >
                    SI #{nextSI}
                  </Body>
                )}
              </Box>
            }
          >
            {!selectPlanholder ? (
              <EmptyStateCard
                title="No planholder selected"
                description="Select a planholder to unlock the payment form."
              />
            ) : (
              <Flex direction="column" gap={STANDARD_SPACING.sm}>
                <Grid
                  templateColumns={{
                    base: "1fr",
                    md: "repeat(2, minmax(0, 1fr))",
                  }}
                  gap={STANDARD_SPACING.xs}
                >
                  <SelectFloatingLabel
                    label="Payment Class"
                    collection={PayClass}
                    value={[paymentClass]}
                    onValueChanged={(value) => setPaymentClass(value[0])}
                  />
                  <SelectFloatingLabel
                    label="Payment Type"
                    collection={PayType}
                    value={[paymentType]}
                    onValueChanged={(value) => setPaymentType(value[0])}
                  />

                  <InputFloatingLabel
                    label={
                      selectPlanholder.EntryType === "PH"
                        ? "SI Date"
                        : "AR Date"
                    }
                    name="sidate"
                    type="date"
                    value={selectedSIDate}
                    onChange={(event) => setSelectedSIDate(event.target.value)}
                  />

                  <InputFloatingLabel
                    key={nextSI}
                    label={
                      selectPlanholder.EntryType === "PH"
                        ? "Sales Invoice Number"
                        : "AR Number"
                    }
                    name="si"
                    value={nextSI}
                    onChange={(event) => setNextSI(event.currentTarget.value)}
                  />

                  <InputFloatingLabel
                    label={
                      selectPlanholder.EntryType === "PH"
                        ? "Sales Invoice Extension"
                        : "AR Extension"
                    }
                    name="siext"
                  />
                </Grid>

                <FieldBlock label="Amount">
                  <HStack
                    gap={{ base: 2, md: STANDARD_SPACING.xs }}
                    align="stretch"
                    alignItems="center"
                  >
                    {selectPlanholder.EntryType === "PH" && (
                      <Button
                        aria-label="Decrease amount"
                        onClick={handleDecrease}
                        variant="outline"
                        borderColor={BRAND_COLORS.neutralBorder}
                        {...STANDARD_ICON_BUTTON_STYLES.sm}
                      >
                        <LuMinus />
                      </Button>
                    )}

                    <Input
                      value={installmentAmount}
                      onChange={(event) =>
                        setInstallmentAmount(
                          Number(event.currentTarget.value) || 0,
                        )
                      }
                      textAlign="center"
                      fontSize={COMPACT_FONT_SIZES.amount}
                      fontWeight="700"
                      h="48px"
                      borderRadius={STANDARD_RADIUS.lg}
                      borderColor={BRAND_COLORS.neutralBorder}
                    />

                    {selectPlanholder.EntryType === "PH" && (
                      <Button
                        aria-label="Increase amount"
                        onClick={handleIncrease}
                        variant="outline"
                        borderColor={BRAND_COLORS.neutralBorder}
                        {...STANDARD_ICON_BUTTON_STYLES.sm}
                      >
                        <LuPlus />
                      </Button>
                    )}
                  </HStack>
                </FieldBlock>

                {selectPlanholder.EntryType === "PH" && (
                  <>
                    <FieldBlock label="Tax Breakdown">
                      <Flex
                        justify="space-between"
                        align={{ base: "stretch", md: "center" }}
                        direction={{ base: "column", md: "row" }}
                        gap={{ base: 2, md: 3 }}
                        mb={{
                          base: STANDARD_SPACING.xs,
                          md: STANDARD_SPACING.sm,
                        }}
                      >
                        <Body
                          color="gray.500"
                          fontSize={COMPACT_FONT_SIZES.caption}
                        >
                          Quick summary for the current amount.
                        </Body>
                        {!isTaxBreakdownAlwaysOpen && (
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            color={BRAND_COLORS.primaryGreen}
                            px={0}
                            alignSelf={{ base: "flex-start", md: "auto" }}
                            onClick={() =>
                              setShowFullTaxBreakdown((prev) => !prev)
                            }
                          >
                            {showFullTaxBreakdown
                              ? "Hide full breakdown"
                              : "View full breakdown"}
                          </Button>
                        )}
                      </Flex>
                      <Grid
                        templateColumns={{
                          base: "repeat(2, minmax(0, 1fr))",
                          md: "repeat(3, minmax(0, 1fr))",
                        }}
                        gap={{
                          base: STANDARD_SPACING.xs,
                          md: STANDARD_SPACING.sm,
                        }}
                      >
                        <CompactMetric
                          label="Vatable"
                          value={formatCurrency(computed.vatableSales)}
                        />
                        <CompactMetric
                          label="VAT (12%)"
                          value={formatCurrency(computed.vatAmount)}
                        />
                        <CompactMetric
                          label="Amount due"
                          value={formatCurrency(computed.amountDue)}
                          accent={STANDARD_COLOR_TOKENS.brand.primaryGreen}
                          gridColumn={{ base: "1 / -1", md: "auto" }}
                        />
                      </Grid>

                      <Collapsible.Root open={isFullTaxBreakdownOpen}>
                        <Collapsible.Content>
                          <Box
                            mt={STANDARD_SPACING.sm}
                            borderWidth="1px"
                            borderColor={BRAND_COLORS.neutralBorder}
                            borderRadius={STANDARD_RADIUS.lg}
                            px={STANDARD_SPACING.sm}
                            py={STANDARD_SPACING.xs}
                            bg={BRAND_COLORS.white}
                          >
                            <Grid
                              templateColumns={{
                                base: "1fr",
                                md: "repeat(2, minmax(0, 1fr))",
                              }}
                              gap={{ base: 0, md: STANDARD_SPACING.sm }}
                            >
                              <Box>
                                <BreakdownRow
                                  label="Vatable sales"
                                  value={formatCurrency(computed.vatableSales)}
                                />
                                <BreakdownRow
                                  label="Total sales"
                                  value={formatCurrency(computed.totalSales)}
                                />
                                <BreakdownRow
                                  label="Add 12% VAT"
                                  value={formatCurrency(computed.vat)}
                                />
                                <BreakdownRow
                                  label="Zero rated sales"
                                  value={formatCurrency(
                                    computed.zeroRatedSales,
                                  )}
                                />
                                <BreakdownRow
                                  label="Amount net of VAT"
                                  value={formatCurrency(
                                    computed.amountNetOfVat,
                                  )}
                                />
                                <BreakdownRow
                                  label="Withholding tax"
                                  value={formatCurrency(
                                    computed.withholdingTax,
                                  )}
                                  last
                                />
                              </Box>
                              <Box>
                                <BreakdownRow
                                  label="VAT exempt sales"
                                  value={formatCurrency(
                                    computed.vatExemptSales,
                                  )}
                                />
                                <BreakdownRow
                                  label="Less VAT"
                                  value={formatCurrency(computed.lessVat)}
                                />
                                <BreakdownRow
                                  label="Sub total"
                                  value={formatCurrency(computed.subTotal)}
                                />
                                <BreakdownRow
                                  label="VAT amount"
                                  value={formatCurrency(computed.vatAmount)}
                                />
                                <BreakdownRow
                                  label="Amount due"
                                  value={formatCurrency(computed.amountDue)}
                                />
                                <BreakdownRow
                                  label="Total amount due"
                                  value={formatCurrency(
                                    computed.totalAmountDue,
                                  )}
                                  last
                                />
                              </Box>
                            </Grid>
                          </Box>
                        </Collapsible.Content>
                      </Collapsible.Root>
                    </FieldBlock>

                    <Grid
                      templateColumns={{
                        base: "repeat(2, minmax(0, 1fr))",
                        md: "repeat(2, minmax(0, 1fr))",
                        xl: "repeat(4, minmax(0, 1fr))",
                      }}
                      gap={{
                        base: STANDARD_SPACING.xs,
                        md: STANDARD_SPACING.sm,
                      }}
                    >
                      <DetailTile
                        label="Com CBI"
                        value={formatCurrency(computed.comCBI)}
                      />
                      <DetailTile
                        label="NCom CBI"
                        value={formatCurrency(computed.ncomCBI)}
                      />
                      <DetailTile
                        label="Commission"
                        value={formatCurrency(computed.commission)}
                      />
                      <DetailTile
                        label="Transportation Expense"
                        value={formatCurrency(computed.transportationExpense)}
                      />
                    </Grid>
                  </>
                )}

                <Collapsible.Root
                  open={paymentType === "CK"}
                  unmountOnExit={false}
                >
                  <Collapsible.Content>
                    <Separator />
                    <FieldBlock label="Cheque Details">
                      <Grid
                        templateColumns={{
                          base: "1fr",
                          md: "repeat(2, minmax(0, 1fr))",
                          xl: "repeat(4, minmax(0, 1fr))",
                        }}
                        gap={{
                          base: STANDARD_SPACING.xs,
                          md: STANDARD_SPACING.sm,
                        }}
                      >
                        <InputFloatingLabel
                          key={chequeData.actno}
                          label="Account Number"
                          value={chequeData.actno}
                          onChange={(event) =>
                            setChequeData((prev) => ({
                              ...prev,
                              actno: event.target.value,
                            }))
                          }
                        />
                        <InputFloatingLabel
                          key={chequeData.accname}
                          label="Account Name"
                          value={chequeData.accname}
                          onChange={(event) =>
                            setChequeData((prev) => ({
                              ...prev,
                              accname: event.target.value,
                            }))
                          }
                        />
                        <InputFloatingLabel
                          key={chequeData.bankName}
                          label="Bank Name"
                          value={chequeData.bankName}
                          disabled={isProcessing}
                          onChange={(event) =>
                            setChequeData((prev) => ({
                              ...prev,
                              bankName: event.target.value,
                            }))
                          }
                        />
                        <InputFloatingLabel
                          key={chequeData.bankBranch}
                          label="Bank Branch"
                          value={chequeData.bankBranch}
                          disabled={isProcessing}
                          onChange={(event) =>
                            setChequeData((prev) => ({
                              ...prev,
                              bankBranch: event.target.value,
                            }))
                          }
                        />
                        <InputFloatingLabel
                          key={chequeData.chequeNumber}
                          label="Cheque Number"
                          value={chequeData.chequeNumber}
                          disabled={isProcessing}
                          onChange={(event) =>
                            setChequeData((prev) => ({
                              ...prev,
                              chequeNumber: event.target.value,
                            }))
                          }
                        />

                        <Box gridColumn={{ md: "span 2" }}>
                          <FileUpload.Root width="100%">
                            <FileUpload.HiddenInput
                              onChange={(event) => {
                                const files = Array.from(
                                  event.target.files || [],
                                );
                                handleFileChange(files);
                              }}
                            />
                            <FileUpload.Context>
                              {({ acceptedFiles }) => (
                                <Box
                                  asChild
                                  width="100%"
                                  border="1px solid"
                                  borderColor={BRAND_COLORS.neutralBorder}
                                  borderRadius={STANDARD_RADIUS.md}
                                  cursor="pointer"
                                  p={STANDARD_SPACING.xs}
                                  fontSize={COMPACT_FONT_SIZES.body}
                                  _hover={{
                                    borderColor: BRAND_COLORS.primaryGreen,
                                  }}
                                >
                                  <FileUpload.Trigger>
                                    {isProcessing ? (
                                      <Flex align="center" gap={2}>
                                        <Spinner size="sm" />
                                        <Body>Processing cheque...</Body>
                                      </Flex>
                                    ) : acceptedFiles.length === 0 ? (
                                      <Body>Upload cheque slip</Body>
                                    ) : (
                                      <Body>{acceptedFiles[0].name}</Body>
                                    )}
                                  </FileUpload.Trigger>
                                </Box>
                              )}
                            </FileUpload.Context>
                          </FileUpload.Root>

                          {!isProcessing && chequeData.actno && (
                            <Body
                              fontSize={COMPACT_FONT_SIZES.caption}
                              color={BRAND_COLORS.primaryGreen}
                              mt={1}
                            >
                              OCR data loaded
                            </Body>
                          )}
                        </Box>
                      </Grid>
                    </FieldBlock>
                  </Collapsible.Content>
                </Collapsible.Root>

                <Box>
                  <PrimaryMdFlexButton
                    {...STANDARD_BUTTON_STYLES.md}
                    width="full"
                    onClick={() => {
                      if (payments.length > 0) {
                        const isLaf = TblLoanHdrData.some(
                          (item) => item.LAFNo === payments[0].LPANo,
                        );
                        const entryType = selectPlanholder?.EntryType;
                        const canProceed =
                          (entryType === "PH" && !isLaf) ||
                          (entryType === "LOAN" && isLaf);

                        if (canProceed) {
                          handleAddPayment();
                        } else {
                          toast.info(
                            "Payment cannot be saved. Please prepare drs the current encoded payment to proceed.",
                          );
                        }
                      } else {
                        handleAddPayment();
                      }
                    }}
                  >
                    Add to list
                  </PrimaryMdFlexButton>
                  <Body
                    textAlign="center"
                    color="gray.600"
                    fontSize={COMPACT_FONT_SIZES.caption}
                    mt={3}
                  >
                    Review the tax breakdown before adding
                  </Body>
                </Box>
              </Flex>
            )}
          </SectionCard>
        </Box>
      </Grid>

      <Dialog.Root
        open={isDialogOpen}
        onOpenChange={(event) => setIsDialogOpen(event.open)}
        size="xl"
        placement="center"
      >
        <Portal>
          <Dialog.Backdrop />
          <Dialog.Positioner>
            <Dialog.Content
              borderRadius={STANDARD_RADIUS.lg}
              boxShadow={STANDARD_SHADOWS.level3}
            >
              <Dialog.Body>
                <Box py={8}>
                  <EmptyStateCard
                    title="Cancelled SI"
                    description="No cancelled sales invoice records available."
                  />
                </Box>
              </Dialog.Body>
              <Dialog.Footer>
                <Dialog.ActionTrigger asChild>
                  <CancelSolidButton onClick={() => setIsDialogOpen(false)} />
                </Dialog.ActionTrigger>
                <SaveButton />
              </Dialog.Footer>
              <Dialog.CloseTrigger asChild>
                <CloseButton size="sm" onClick={() => setIsDialogOpen(false)} />
              </Dialog.CloseTrigger>
            </Dialog.Content>
          </Dialog.Positioner>
        </Portal>
      </Dialog.Root>
    </Box>
  );
}
