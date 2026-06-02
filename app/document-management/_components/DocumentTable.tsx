"use client";

import * as React from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { Box, Text, Badge, Flex, Grid, VStack } from "@chakra-ui/react";
import { Ban, ArrowRightLeft, Inbox } from "lucide-react";
import { toast } from "sonner";

import {
  documents,
  type Documents,
  EMPLOYEES,
} from "@/data/doc-management/documenttype";

import DataTable from "@/components/common/reusable-tableV2/DataTable";
import {
  DrawerDetailField,
  DrawerDetailGrid,
  DrawerDetailHeader,
  DrawerSectionCard,
} from "@/components/common/reusable-tableV2/components/DrawerDetailPrimitives";
import {
  multiSelectFilter,
  type RowAction,
} from "@/components/common/reusable-tableV2/types";
import { Employee } from "@/data/doc-management/employeeSelector";
import BlockDocumentModal from "./BlockDocumentsModal";
import ReassignDocumentModal from "./ReassignDocumentsModal";
import {
  AssignedDocRow,
  BlockDocumentPayload,
  DocumentSummaryFilter,
  ReassignDocumentPayload,
} from "./types";
import AssignDocumentsForm, {
  AssignDocumentPayload,
} from "./AssignDocumentsForm";
import ProfileSectionCard from "@/components/saleforce/components/profile-section-card";
import { BRAND_COLORS } from "@/lib/theme/brand-colors";
import {
  STANDARD_EMPTY_STATE_TOKENS,
  STANDARD_RADIUS,
  STANDARD_SPACING,
  STANDARD_TYPOGRAPHY,
} from "@/lib/theme/standard-design-tokens";
import {
  DISPLAY_STATUS_STYLES,
  type DisplayStatusStyle,
} from "@/lib/theme/status-display-tokens";

function createEmployeeMap(employees: Employee[]) {
  return new Map(employees.map((employee) => [employee.id, employee]));
}

function getAssignedStatus(
  doc: Documents,
  employee?: Employee,
): AssignedDocRow["assignedStatus"] {
  if (!doc.salesForceId || !doc.assignedTo) return "Unassigned";
  if (employee) return "Assigned";
  return "Unknown Employee";
}

function buildAssignedDocumentRows(
  employees: Employee[],
  docs: Documents[],
): AssignedDocRow[] {
  const employeeMap = createEmployeeMap(employees);

  return docs.map((doc) => {
    const employee = doc.salesForceId
      ? employeeMap.get(doc.salesForceId)
      : undefined;

    return {
      ...doc,
      controlNo: doc.controlNo,
      employeeName: employee?.name ?? doc.assignedTo ?? "(no assignee)",
      branch: employee?.branch ?? "(unknown branch)",
      department: employee?.branch ?? "(unknown department)",
      remainingQtyNum: Number(doc.remainingQty || 0),
      assignedStatus: getAssignedStatus(doc, employee),
      expiryDateNum: doc.expiryDate || "",
    };
  });
}

function getAssignedStatusStyle(status: AssignedDocRow["assignedStatus"]) {
  if (status === "Assigned") return DISPLAY_STATUS_STYLES.approved;
  if (status === "Unknown Employee") return DISPLAY_STATUS_STYLES.pending;
  return DISPLAY_STATUS_STYLES.fallback;
}

function getRemainingStyle(value: number) {
  if (value <= 0) return DISPLAY_STATUS_STYLES.denied;
  if (value <= 5) return DISPLAY_STATUS_STYLES.pending;
  return DISPLAY_STATUS_STYLES.approved;
}

function StandardBadge({
  children,
  style,
}: {
  children: React.ReactNode;
  style: DisplayStatusStyle;
}) {
  return (
    <Badge
      bg={style.bg}
      color={style.color}
      borderColor={style.borderColor}
      borderWidth={style.borderWidth}
      borderRadius={STANDARD_RADIUS.full}
      fontWeight={style.fontWeight}
      px={2}
      py={0.5}
    >
      {children}
    </Badge>
  );
}

const assignedDocumentColumns: ColumnDef<AssignedDocRow>[] = [
  {
    accessorKey: "documentType",
    header: "Document Type",
    filterFn: multiSelectFilter,
    cell: ({ getValue }) => (
      <StandardBadge style={DISPLAY_STATUS_STYLES.fallback}>
        {getValue<string>()}
      </StandardBadge>
    ),
    meta: {
      filterVariant: "multiSelect",
      responsivePriority: 1,
      alwaysVisible: true,
      width: "220px",
      minWidth: "220px",
    },
  },
  {
    accessorKey: "assignedStatus",
    header: "Status",
    filterFn: multiSelectFilter,
    cell: ({ getValue }) => {
      const value = getValue<AssignedDocRow["assignedStatus"]>();
      return (
        <StandardBadge style={getAssignedStatusStyle(value)}>
          {value}
        </StandardBadge>
      );
    },
    meta: {
      filterVariant: "multiSelect",
      width: "90px",
      minWidth: "90px",
    },
  },
  {
    accessorKey: "employeeName",
    header: "Assigned To",
    meta: {
      width: "90px",
      minWidth: "90px",
    },
  },
  {
    accessorKey: "remainingQtyNum",
    header: "Remaining",
    enableColumnFilter: false,
    meta: {
      responsivePriority: 2,
      alwaysVisible: true,
      numeric: true,
      width: "96px",
      minWidth: "88px",
    },
    cell: ({ getValue }) => {
      const value = getValue<number>();
      const style = getRemainingStyle(value);

      return <StandardBadge style={style}>{value}</StandardBadge>;
    },
  },
  {
    accessorKey: "expiryDate",
    header: "Expiry",
    enableColumnFilter: false,
    meta: {
      width: "90px",
      minWidth: "90px",
    },
  },
];

function AssignedDocumentDetail({ row }: { row: AssignedDocRow }) {
  const detailItems = [
    { label: "Assigned To", value: row.employeeName },
    { label: "SalesForce ID", value: row.salesForceId || "(no salesForceId)" },
    { label: "Document Type", value: row.documentType },
    { label: "Doc Code", value: row.documentCode },
    { label: "Control No", value: row.controlNo },
    {
      label: "Range",
      value: `${row.documentStart}-${row.documentEnd}${
        row.documentExt ? ` (${row.documentExt})` : ""
      }`,
    },
    { label: "Qty In Unit", value: row.qtyInUnit },
    {
      label: "Remaining",
      valueNode: (
        <StandardBadge style={getRemainingStyle(row.remainingQtyNum)}>
          {row.remainingQtyNum}
        </StandardBadge>
      ),
    },
    { label: "Expiry", value: row.expiryDate },
    {
      label: "Status",
      valueNode: (
        <StandardBadge style={getAssignedStatusStyle(row.assignedStatus)}>
          {row.assignedStatus}
        </StandardBadge>
      ),
    },
  ];

  return (
    <VStack align="stretch" gap={4}>
      <DrawerDetailHeader
        eyebrow="Assigned To"
        title={row.employeeName}
        badge={
          <StandardBadge style={getAssignedStatusStyle(row.assignedStatus)}>
            {row.assignedStatus}
          </StandardBadge>
        }
      />

      <DrawerSectionCard title="Request Details">
        <DrawerDetailGrid>
          {detailItems.map((item) => (
            <DrawerDetailField
              key={item.label}
              label={item.label}
              value={item.value}
              valueNode={item.valueNode}
            />
          ))}
        </DrawerDetailGrid>
      </DrawerSectionCard>
    </VStack>
  );
}

function DocumentEmptyState({ employee }: { employee: Employee | null }) {
  return (
    <Box
      display="grid"
      justifyItems="center"
      gap={2}
      py={STANDARD_SPACING.md}
      px={STANDARD_SPACING.sm}
      textAlign="center"
    >
      <Box
        display="grid"
        placeItems="center"
        boxSize="40px"
        borderRadius={STANDARD_RADIUS.full}
        bg={BRAND_COLORS.successBg}
        color={BRAND_COLORS.primaryGreen}
      >
        <Inbox size={20} />
      </Box>

      <Text
        fontWeight={STANDARD_EMPTY_STATE_TOKENS.titleFontWeight}
        color={BRAND_COLORS.neutralText}
      >
        No Documents Found
      </Text>

      <Text
        fontSize="sm"
        fontWeight={STANDARD_EMPTY_STATE_TOKENS.descriptionFontWeight}
        color="gray.500"
        maxW="360px"
      >
        {employee
          ? "Assign a document series to this employee or clear the employee selection to view all document series."
          : "Try adjusting the table search or filters to find a document series."}
      </Text>
    </Box>
  );
}

type ModalType = "block" | "reassign" | "assign" | null;

type DocumentTableProps = {
  employee: Employee | null;
  summaryFilter?: DocumentSummaryFilter;
  topContent?: React.ReactNode;
};

export default function DocumentTable({
  employee,
  summaryFilter = "All",
  topContent,
}: DocumentTableProps) {
  const [data, setData] = React.useState<AssignedDocRow[]>(() =>
    buildAssignedDocumentRows(EMPLOYEES, documents),
  );

  const baseTableData = React.useMemo(() => {
    if (!employee) return data;
    return data.filter((row) => row.salesForceId === employee.id);
  }, [data, employee]);

  const tableData = React.useMemo(() => {
    if (summaryFilter === "All") return baseTableData;

    if (summaryFilter === "Assigned") {
      return baseTableData.filter(
        (row) => row.assignedStatus !== "Unassigned",
      );
    }

    if (summaryFilter === "Unassigned") {
      return baseTableData.filter(
        (row) => row.assignedStatus === "Unassigned",
      );
    }

    return baseTableData.filter((row) => row.remainingQtyNum <= 5);
  }, [baseTableData, summaryFilter]);

  const lowRemainingCount = React.useMemo(() => {
    return tableData.filter((row) => row.remainingQtyNum <= 5).length;
  }, [tableData]);

  const unassignedCount = React.useMemo(() => {
    return tableData.filter((row) => row.assignedStatus === "Unassigned").length;
  }, [tableData]);

  const tableDescription = (
    <Flex
      align={{ base: "flex-start", md: "center" }}
      direction={{ base: "column", md: "row" }}
      gap={{ base: 0.5, md: 2 }}
      mt={1}
      flexWrap="wrap"
      fontSize={STANDARD_TYPOGRAPHY.caption.fontSize.desktop}
      fontWeight={STANDARD_TYPOGRAPHY.caption.fontWeight}
      lineHeight="1.4"
    >
      <Text as="span" fontSize="inherit" lineHeight="inherit" color="gray.600">
        {employee
          ? `Showing ${tableData.length} document series assigned to ${employee.name}. Use row actions to block or reassign a series.`
          : `Showing ${tableData.length} document series across all employees. Select an employee to assign new documents.`}
      </Text>
      <Text as="span" fontSize="inherit" lineHeight="inherit" color="gray.500">
        {lowRemainingCount} low or empty remaining series
        {unassignedCount > 0 ? `, ${unassignedCount} unassigned` : ""}.
      </Text>
    </Flex>
  );

  const [selectedRow, setSelectedRow] = React.useState<AssignedDocRow | null>(
    null,
  );
  const [modalType, setModalType] = React.useState<ModalType>(null);

  const selectedEmployeeId = selectedRow?.salesForceId ?? employee?.id ?? "";

  const closeModal = React.useCallback(() => {
    setModalType(null);
    setSelectedRow(null);
  }, []);

  const openBlockModal = React.useCallback((row: AssignedDocRow) => {
    setSelectedRow(row);
    setModalType("block");
  }, []);

  const openReassignModal = React.useCallback((row: AssignedDocRow) => {
    setSelectedRow(row);
    setModalType("reassign");
  }, []);

  const handleAssignSubmit = React.useCallback(
    (payload: AssignDocumentPayload) => {
      const assignedEmployee =
        EMPLOYEES.find((emp) => emp.id === payload.selectedEmployee.id) ??
        employee;

      if (!assignedEmployee) {
        toast.error("No employee selected");
        return;
      }

      const [start = "", end = ""] = payload.documentSeries.split("-");

      const newRow: AssignedDocRow = {
        ...documents[0],
        documentCode: `DOC-${Date.now()}`,
        controlNo: `CTRL-${Date.now()}`,
        assignedTo: assignedEmployee.name,
        salesForceId: assignedEmployee.id,
        employeeName: assignedEmployee.name,
        branch: assignedEmployee.branch,
        assignedStatus: "Assigned",
        remainingQtyNum: Number(payload.quantity || 0),
        qtyInUnit: payload.quantity || "0",
        documentType: payload.docType,
        documentStart: start,
        documentEnd: end,
        expiryDate: "",
        expiryDateNum: "",
      };

      setData((prev) => [newRow, ...prev]);
      toast.success(`Assigned ${payload.docType} to ${assignedEmployee.name}`);
      closeModal();
    },
    [closeModal, employee],
  );

  const handleBlockSubmit = React.useCallback(
    (payload: BlockDocumentPayload) => {
      toast.success(
        `Blocked ${payload.documentCode} (${payload.documentStart}-${payload.documentEnd})`,
      );
      closeModal();
    },
    [closeModal],
  );

  const handleReassignSubmit = React.useCallback(
    (payload: ReassignDocumentPayload) => {
      const employee = EMPLOYEES.find(
        (emp) => emp.id === payload.newEmployeeId,
      );

      setData((prev) =>
        prev.map((item) =>
          item.documentCode === payload.documentCode
            ? {
                ...item,
                salesForceId: employee?.id ?? item.salesForceId,
                assignedTo: employee?.name ?? item.assignedTo,
                employeeName: employee?.name ?? item.employeeName,
                branch: employee?.branch ?? item.branch,
                assignedStatus: "Assigned",
              }
            : item,
        ),
      );

      toast.success(
        `Reassigned ${payload.documentCode} to ${employee?.name ?? payload.newEmployeeId}`,
      );

      closeModal();
    },
    [closeModal],
  );

  const rowActions = React.useMemo<RowAction<AssignedDocRow>[]>(
    () => [
      {
        id: "block-document",
        label: "Block Document",
        icon: Ban,
        onClick: (row) => openBlockModal(row),
      },
      {
        id: "reassign-document",
        label: "Reassign Document",
        icon: ArrowRightLeft,
        separator: true,
        onClick: (row) => openReassignModal(row),
      },
    ],
    [openBlockModal, openReassignModal],
  );

  return (
    <Flex direction="column" gap={4}>
      {employee && (
        <ProfileSectionCard
          title="Assign Documents"
          description="Assign a document type, quantity, and series to the selected employee."
        >
          <Flex direction="column" gap={4}>
            {topContent ? (
              <Grid
                templateColumns={{
                  base: "1fr",
                  sm: "repeat(2, minmax(0, 1fr))",
                  lg: "repeat(3, minmax(0, 1fr))",
                }}
                columnGap={4}
                rowGap={3}
                alignItems="start"
              >
                {topContent}
              </Grid>
            ) : null}
            <AssignDocumentsForm
              employee={employee}
              onAssigned={handleAssignSubmit}
            />
          </Flex>
        </ProfileSectionCard>
      )}
      <DataTable<AssignedDocRow>
        title="Assigned Documents"
        description={tableDescription}
        columns={assignedDocumentColumns}
        data={tableData}
        getRowId={(row) => row.documentCode}
        size="sm"
        rowActions={rowActions}
        onReorder={setData}
        features={{
          search: true,
          filtering: true,
          sorting: true,
          pagination: true,
          columnToggle: false,
          selection: false,
          draggable: false,
          detailSidebar: true,
        }}
        renderDetail={(row) => <AssignedDocumentDetail row={row} />}
        mobileConfig={{
          viewMode: "accordion",
          titleTransform: "uppercase",
          primaryField: "documentType",
          secondaryField: "documentCode",
          badgeField: "remainingQtyNum",
          visibleFields: [
            "controlNo",
            "employeeName",
            "branch",
            "assignedStatus",
            "expiryDate",
          ],
          labelMap: {
            documentCode: "Document Code",
            remainingQtyNum: "Remaining",
            controlNo: "Control No.",
            employeeName: "Assigned To",
            branch: "Branch",
            assignedStatus: "Status",
            expiryDate: "Expiry",
          },
          valueFormatter: {
            remainingQtyNum: (value) => {
              const num = Number(value);
              return isNaN(num) ? String(value) : String(num);
            },
          },
          badgeColorMap: {
            "0": "red",
            "1": "orange",
            "2": "orange",
            "3": "orange",
            "4": "orange",
            "5": "orange",
          },
        }}
        emptyState={<DocumentEmptyState employee={employee} />}
      />

      <BlockDocumentModal
        open={modalType === "block"}
        onClose={closeModal}
        row={selectedRow}
        employeeID={selectedEmployeeId}
        onSubmit={handleBlockSubmit}
      />

      <ReassignDocumentModal
        open={modalType === "reassign"}
        onClose={closeModal}
        row={selectedRow}
        employeeID={selectedEmployeeId}
        onSubmit={handleReassignSubmit}
      />
    </Flex>
  );
}
