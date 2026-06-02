"use client";

import {
  Box,
  Button,
  CloseButton,
  Dialog,
  Flex,
  Grid,
  GridItem,
  Portal,
  Separator,
  SimpleGrid,
  Text,
  VStack,
} from "@chakra-ui/react";
import type { ColumnDef } from "@tanstack/react-table";

import {
  Body,
  CancelSolidButton,
  DeleteSolidButton,
  InputFloatingLabel,
  SaveButton,
  Small,
} from "st-peter-ui";
import { depositHDR, samplePayments } from "../data/paymentDetails";
import { useMemo, useState } from "react";

import {
  LookupColumn,
  LookupField,
} from "@/components/common/reusable-lookup/LookUpField";
import { Employee } from "@/data/doc-management/employeeSelector";
import { EMPLOYEES } from "@/data/doc-management/documenttype";
import DataTable from "@/components/common/reusable-tableV2/DataTable";
import DrsPaymentSummary from "../components/drsPaymentSummary";
import { DrsFunction } from "../utils/drsFunction";
import type { DepositHdr, DrsRowData } from "../data/payment.types";
import { Page } from "@/components/page/page";
import Card from "@/components/cards/Card";
import { EmptyStateCard } from "@/components/cards/EmptyStateCard";
import LabelText from "@/components/texts/LabelText";
import SectionTitle from "@/components/texts/SectionTitle";
import { BRAND_COLORS } from "@/lib/theme/brand-colors";
import { FORM_LAYOUT } from "@/lib/theme/layout-tokens";
import {
  STANDARD_BUTTON_STYLES,
  STANDARD_RADIUS,
  STANDARD_SHADOWS,
  STANDARD_SPACING,
} from "@/lib/theme/standard-design-tokens";

const depositTableColumns: ColumnDef<DepositHdr>[] = [
  {
    accessorKey: "name",
    header: "DRS Ref",
    meta: {
      width: "164px",
      minWidth: "150px",
      responsivePriority: 1,
      alwaysVisible: true,
    },
    cell: ({ row }) => (
      <Text
        fontSize="xs"
        fontWeight="700"
        color={BRAND_COLORS.neutralText}
        overflow="hidden"
        textOverflow="ellipsis"
        whiteSpace="nowrap"
        title={row.original.name}
      >
        {row.original.name}
      </Text>
    ),
  },
  {
    accessorKey: "DepositDateTime",
    header: "Date",
    meta: {
      width: "126px",
      minWidth: "116px",
      responsivePriority: 2,
    },
    cell: ({ row }) => (
      <Text
        fontSize="xs"
        color="gray.600"
        overflow="hidden"
        textOverflow="ellipsis"
        whiteSpace="nowrap"
        title={row.original.DepositDateTime}
      >
        {row.original.DepositDateTime}
      </Text>
    ),
  },
  {
    accessorKey: "Amount",
    header: "Amount",
    meta: {
      numeric: true,
      width: "90px",
      minWidth: "84px",
      responsivePriority: 3,
    },
    cell: ({ row }) => (
      <Text
        fontSize="xs"
        fontWeight="700"
        color={BRAND_COLORS.neutralText}
        whiteSpace="nowrap"
      >
        {row.original.Amount}
      </Text>
    ),
  },
];

const remittanceTableColumns: ColumnDef<DrsRowData>[] = [
  {
    accessorKey: "LPANo",
    header: "LPA",
    meta: {
      width: "92px",
      minWidth: "84px",
      responsivePriority: 1,
      alwaysVisible: true,
    },
    cell: ({ row }) => (
      <Text
        fontSize="xs"
        fontWeight="700"
        color={BRAND_COLORS.neutralText}
        overflow="hidden"
        textOverflow="ellipsis"
        whiteSpace="nowrap"
        title={row.original.LPANo}
      >
        {row.original.LPANo}
      </Text>
    ),
  },
  {
    accessorKey: "name",
    header: "Planholder",
    meta: {
      width: "132px",
      minWidth: "120px",
      responsivePriority: 2,
    },
    cell: ({ row }) => (
      <Text
        fontSize="xs"
        color={BRAND_COLORS.neutralText}
        overflow="hidden"
        textOverflow="ellipsis"
        whiteSpace="nowrap"
        title={row.original.name}
      >
        {row.original.name}
      </Text>
    ),
  },
  {
    accessorKey: "InstNo",
    header: "Inst",
    meta: {
      width: "56px",
      minWidth: "52px",
      responsivePriority: 5,
    },
  },
  {
    accessorKey: "SIDate",
    header: "SI Date",
    meta: {
      width: "92px",
      minWidth: "84px",
      responsivePriority: 4,
    },
  },
  {
    accessorKey: "SI",
    header: "SI No.",
    meta: {
      width: "88px",
      minWidth: "80px",
      responsivePriority: 3,
    },
  },
  {
    accessorKey: "PayClass",
    header: "PC",
    meta: {
      width: "48px",
      minWidth: "44px",
      responsivePriority: 6,
    },
  },
  {
    accessorKey: "remarks",
    header: "Remarks",
    meta: {
      width: "92px",
      minWidth: "84px",
      responsivePriority: 14,
    },
  },
  {
    accessorKey: "aging",
    header: "Aging",
    meta: {
      width: "64px",
      minWidth: "58px",
      responsivePriority: 13,
    },
  },
  {
    accessorKey: "GrossCom",
    header: "COM",
    meta: {
      numeric: true,
      width: "76px",
      minWidth: "70px",
      responsivePriority: 7,
    },
  },
  {
    accessorKey: "ncom",
    header: "NCOM",
    meta: {
      numeric: true,
      width: "76px",
      minWidth: "70px",
      responsivePriority: 8,
    },
  },
  {
    accessorKey: "others",
    header: "Others",
    meta: {
      numeric: true,
      width: "76px",
      minWidth: "70px",
      responsivePriority: 12,
    },
  },
  {
    accessorKey: "ComDue",
    header: "CBI",
    meta: {
      numeric: true,
      width: "76px",
      minWidth: "70px",
      responsivePriority: 9,
    },
  },
  {
    accessorKey: "TEPCV",
    header: "TE",
    meta: {
      numeric: true,
      width: "72px",
      minWidth: "66px",
      responsivePriority: 10,
    },
  },
  {
    accessorKey: "COMPCV",
    header: "BC",
    meta: {
      numeric: true,
      width: "72px",
      minWidth: "66px",
      responsivePriority: 11,
    },
  },
  {
    accessorKey: "net",
    header: "Net",
    meta: {
      numeric: true,
      width: "76px",
      minWidth: "70px",
      responsivePriority: 15,
    },
  },
];

const compactDetailLabelProps = {
  labelFontSize: "xs",
  valueFontSize: "sm",
  valueFontWeight: "semibold",
  templateColumns: {
    base: "minmax(96px, max-content) minmax(0, 1fr)",
    md: "120px minmax(0, 1fr)",
  },
} as const;

export default function ViewDeposit() {
  const { rows: remittanceRows, totals } = DrsFunction(samplePayments);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const sortedDrsItems = useMemo(() => {
    return [...depositHDR].sort((a, b) => Number(b.id) - Number(a.id));
  }, []);

  const selectedItem = useMemo(() => {
    return sortedDrsItems.find((item) => item.id === selectedId);
  }, [selectedId, sortedDrsItems]);
  const [open, setOpen] = useState(false);

  const employeeColumns: LookupColumn<Employee>[] = [
    { key: "id", header: "Employee ID" },
    { key: "name", header: "Name" },
    { key: "branch", header: "Branch" },
  ];
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(
    null,
  );

  const breadCrumb = [
    {
      label: "Home",
    },
    {
      label: "Payment",
    },
    {
      label: "View Encode Validated Deposit Slip",
    },
  ];
  return (
    <Page
      breadcrumbItems={breadCrumb}
      title={"View Validated Deposit"}
      description="Review encoded validated deposit slips and related remittance details."
    >
      <Grid
        columnGap={{ base: 0, lg: 5 }}
        rowGap={{ base: 4, md: 5 }}
        templateColumns={{
          base: "1fr",
          lg: "minmax(360px, 420px) minmax(0, 1fr)",
          xl: "minmax(400px, 460px) minmax(0, 1fr)",
        }}
        alignItems="start"
      >
        <GridItem minW={0} overflow="hidden" h="full">
          <DataTable
            title={<SectionTitle>Validated Deposits</SectionTitle>}
            columns={depositTableColumns}
            data={sortedDrsItems}
            size="sm"
            defaultPageSize={10}
            getRowId={(row) => row.id}
            onRowClick={(row) => setSelectedId(row.id)}
            features={{
              search: false,
              sorting: false,
              draggable: false,
              selection: false,
              filtering: false,
              columnToggle: false,
              pagination: false,
              detailSidebar: false,
            }}
            headerContent={
              <LookupField<Employee>
                label=""
                placeholder="Search by employee name or ID..."
                modalTitle="Search Employee"
                columns={employeeColumns}
                dataSource={EMPLOYEES}
                searchKeys={["id", "name", "branch"]}
                onSelect={setSelectedEmployee}
                renderDisplay={(emp) => `${emp.name} (${emp.id})`}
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
            }
            mobileConfig={{
              viewMode: "card",
              primaryField: "name",
              titleTransform: "none",
              secondaryField: "DepositDateTime",
              badgeField: "Amount",
              visibleFields: ["AccountNo", "BankBranch", "BankCode"],
              labelMap: {
                AccountNo: "Account No",
                BankBranch: "Bank Branch",
                BankCode: "Bank Code",
              },
            }}
          />
        </GridItem>

        <GridItem h="full" overflow="hidden">
          <Card.Root>
            <Card.MainContent>
              {!selectedItem && (
                <VStack align="stretch" gap={{ base: 3, md: 4 }}>
                  <Box minW={0}>
                    <SectionTitle>Deposit Details</SectionTitle>
                  </Box>

                  <Separator />

                  <EmptyStateCard
                    title={"No Deposit Selected"}
                    description="Select a Deposit from the left to view details"
                    h="auto"
                    minH={{ base: "220px", md: "320px", lg: "360px" }}
                    bg={BRAND_COLORS.subtleBg}
                    borderColor={BRAND_COLORS.neutralBorder}
                  />
                </VStack>
              )}

              {selectedItem && (
                <VStack align="stretch" gap={{ base: 3, md: 4 }}>
                  <Flex
                    justify="space-between"
                    align={{ base: "stretch", md: "flex-start" }}
                    direction={{ base: "column", md: "row" }}
                    gap={STANDARD_SPACING.sm}
                  >
                    <Box minW={0} flex="1">
                      <SectionTitle>Deposit Details</SectionTitle>
                      <Small color="gray.500">DRS Reference Number</Small>
                      <Body
                        color={BRAND_COLORS.neutralText}
                        fontSize="sm"
                        fontWeight="semibold"
                        overflow="hidden"
                        textOverflow="ellipsis"
                        whiteSpace={{ base: "normal", md: "nowrap" }}
                        wordBreak="break-word"
                        title={selectedItem.name}
                      >
                        {selectedItem.name}
                      </Body>
                    </Box>

                    <VStack
                      align={{ base: "stretch", md: "flex-end" }}
                      gap={STANDARD_SPACING.sm}
                      flexShrink={0}
                    >
                      <Box textAlign={{ base: "left", md: "right" }}>
                        <Small color="gray.500">Amount</Small>
                        <Body
                          color={BRAND_COLORS.primaryGreen}
                          fontSize="sm"
                          fontWeight="bold"
                          whiteSpace="nowrap"
                        >
                          {selectedItem.Amount}
                        </Body>
                      </Box>
                      <Button
                        w={{ base: "full", md: "auto" }}
                        bg={BRAND_COLORS.primaryGreen}
                        color={BRAND_COLORS.white}
                        _hover={{ bg: BRAND_COLORS.darkGreen }}
                        {...STANDARD_BUTTON_STYLES.sm}
                        onClick={() => setOpen(true)}
                      >
                        Encode Supplementary
                      </Button>
                    </VStack>
                  </Flex>

                  <Separator />

                  <SimpleGrid
                    templateColumns={{
                      base: "1fr",
                      xl: "repeat(2, minmax(0, 1fr))",
                    }}
                    columnGap={STANDARD_SPACING.lg}
                    rowGap={STANDARD_SPACING.sm}
                    alignItems="start"
                  >
                    <LabelText
                      {...compactDetailLabelProps}
                      label="Deposit Date Time"
                      value={selectedItem?.DepositDateTime.toString() ?? ""}
                    />
                    {/* <LabelText
                      {...compactDetailLabelProps}
                      label="Reference No."
                      value={selectedItem?.name ?? ""}
                    /> */}
                    <LabelText
                      {...compactDetailLabelProps}
                      label="Account No"
                      value={selectedItem?.AccountNo ?? ""}
                    />
                    <LabelText
                      {...compactDetailLabelProps}
                      label="Bank Branch"
                      value={selectedItem?.BankBranch ?? ""}
                    />
                    <LabelText
                      {...compactDetailLabelProps}
                      label="Bank Code"
                      value={selectedItem?.BankCode ?? ""}
                    />
                    <LabelText
                      {...compactDetailLabelProps}
                      label="Deposited By"
                      value={selectedItem?.DepositedBy || "-"}
                    />
                  </SimpleGrid>

                  <Separator />

                  <Box minW={0} overflow="hidden">
                    <DataTable
                      title={<SectionTitle>Remittance Details</SectionTitle>}
                      description={
                        <Small color="gray.500">Payment records</Small>
                      }
                      columns={remittanceTableColumns}
                      data={remittanceRows}
                      size="sm"
                      defaultPageSize={15}
                      onRowClick={(row) => console.log("Clicked row:", row)}
                      features={{
                        search: false,
                        sorting: false,
                        draggable: false,
                        selection: false,
                        filtering: false,
                        columnToggle: false,
                        pagination: false,
                        detailSidebar: false,
                      }}
                      mobileConfig={{
                        viewMode: "card",
                        primaryField: "LPANo",
                        titleTransform: "none",
                        secondaryField: "name",
                        badgeField: "net",
                        visibleFields: [
                          "SI",
                          "SIDate",
                          "InstNo",
                          "PayClass",
                          "GrossCom",
                          "ComDue",
                        ],
                        labelMap: {
                          LPANo: "LPA",
                          SI: "SI No.",
                          SIDate: "SI Date",
                          InstNo: "Inst",
                          PayClass: "PC",
                          GrossCom: "COM",
                          ComDue: "CBI",
                        },
                      }}
                      summaryRows={[
                        {
                          id: "validated-deposit-remittance-summary",
                          label: "Total",
                          labelColumnId: "SI",
                          aggregations: {
                            GrossCom: "sum",
                            ncom: "sum",
                            ComDue: "sum",
                            others: "sum",
                            TEPCV: "sum",
                            COMPCV: "sum",
                            net: "sum",
                          },
                        },
                      ]}
                    />

                    {/* Mobile summary */}
                    <Box display={{ base: "block", md: "none" }}>
                      <DrsPaymentSummary
                        totals={totals}
                        displayProp
                        variant="plain"
                      />
                    </Box>
                  </Box>

                  <Separator />

                  <Flex justify={{ base: "flex-start", md: "end" }}>
                    <DeleteSolidButton />
                  </Flex>
                </VStack>
              )}
            </Card.MainContent>
          </Card.Root>
        </GridItem>
      </Grid>

      <Dialog.Root open={open} size="xl" placement="center">
        <Portal>
          <Dialog.Backdrop />
          <Dialog.Positioner>
            <Dialog.Content
              w={{
                base: `calc(100vw - ${STANDARD_SPACING.lg})`,
                md: FORM_LAYOUT.containerMaxWidth,
              }}
              maxW="full"
              borderRadius={STANDARD_RADIUS.lg}
              boxShadow={STANDARD_SHADOWS.level3}
            >
              <Dialog.Header>
                <Dialog.Title>Encode Supplementary - {selectedId}</Dialog.Title>
              </Dialog.Header>

              <Separator />

              <Dialog.Body>
                <SimpleGrid
                  columns={{
                    base: 1,
                    md: 2,
                  }}
                  columnGap={STANDARD_SPACING.sm}
                  rowGap={STANDARD_SPACING.sm}
                >
                  <InputFloatingLabel
                    type="date"
                    id="depositdate"
                    label="Deposit Date Time"
                  />
                  <InputFloatingLabel
                    type="number"
                    id="AccountNo"
                    label="Account No#:"
                  />
                  <InputFloatingLabel id="BankBranch" label="Bank Branch" />
                  <InputFloatingLabel id="BankCode" label="Bank Code" />
                  <InputFloatingLabel id="Amount" label="Amount" />
                  <InputFloatingLabel label="Deposited By" />
                </SimpleGrid>
              </Dialog.Body>

              <Dialog.Footer>
                <Dialog.ActionTrigger asChild>
                  <CancelSolidButton onClick={() => setOpen(false)} />
                </Dialog.ActionTrigger>
                <SaveButton />
              </Dialog.Footer>

              <Dialog.CloseTrigger asChild>
                <CloseButton onClick={() => setOpen(false)} />
              </Dialog.CloseTrigger>
            </Dialog.Content>
          </Dialog.Positioner>
        </Portal>
      </Dialog.Root>
    </Page>
  );
}
