"use client";

import * as React from "react";
import {
  Badge,
  Button,
  HStack,
  Separator,
  Text,
  Textarea,
  VStack,
} from "@chakra-ui/react";
import { FiPrinter } from "react-icons/fi";

import type { ApprovalConfig } from "../config/approval-config";
import { DRSPrintModal } from "./DRSPrintModal";
import {
  brandButtonStyle,
  destructiveOutlineButtonStyle,
  getApprovalStatusBadgeStyle,
  neutralOutlineButtonStyle,
} from "../utils/colors";
import {
  formatApprovalDate,
  formatApprovalDateTime,
  formatNumber,
  formatPeso,
} from "../utils/formatters";
import { SupportingDocumentsUpload } from "./SupportingDocumentsUpload";
import {
  DrawerDetailField,
  DrawerDetailGrid,
  DrawerDetailHeader,
  DrawerSectionCard,
} from "@/components/common/reusable-tableV2/components/DrawerDetailPrimitives";

type ApprovalDetailContentProps = {
  row: any;
  config: ApprovalConfig;
  onApprove?: (row: any, remarks: string) => void;
  onDeny?: (row: any, remarks: string) => void;
};

function getNestedValue(row: any, path: string) {
  return path.split(".").reduce((current, key) => current?.[key], row);
}

function getApprovalStatus(row: any) {
  return row.drs?.status ?? row.status;
}

function renderDetailValue(row: any, key: string, label = "") {
  const value = getNestedValue(row, key);

  if (value === null || value === undefined || value === "") {
    return "-";
  }

  const normalizedLabel = label.toLowerCase();
  const normalizedKey = key.toLowerCase();

  if (normalizedLabel.includes("amount") || normalizedKey.includes("amount")) {
    return formatPeso(value);
  }

  if (
    normalizedLabel.includes("date") ||
    normalizedKey.includes("date") ||
    normalizedKey.includes("createdat")
  ) {
    return normalizedKey.includes("time")
      ? formatApprovalDateTime(value)
      : formatApprovalDate(value);
  }

  if (normalizedLabel.includes("count") || normalizedKey.includes("count")) {
    return formatNumber(value);
  }

  if (typeof value === "number") {
    return formatNumber(value);
  }

  return String(value);
}

function StatusBadge({ status }: { status: string }) {
  return <Badge {...getApprovalStatusBadgeStyle(status)}>{status}</Badge>;
}

export function ApprovalDetailContent({
  row,
  config,
  onApprove,
  onDeny,
}: ApprovalDetailContentProps) {
  const [remarks, setRemarks] = React.useState("");
  const [drsPrintOpen, setDrsPrintOpen] = React.useState(false);

  const status = getApprovalStatus(row);
  const isPending = status === "Pending";
  const isDRSApproval = config.detailLayout === "drs-print";

  const primaryField = config.detailFields[0];
  const primaryValue = primaryField
    ? renderDetailValue(row, primaryField.key, primaryField.label)
    : "Approval Request";

  return (
    <VStack align="stretch" gap={{ base: 4, md: 5 }}>
      <DrawerDetailHeader
        eyebrow={config.title}
        title={primaryValue}
        badge={<StatusBadge status={status} />}
      />

      <DrawerSectionCard title="Request Details">
        <DrawerDetailGrid>
          {config.detailFields.map((field) => {
            const isStatusField =
              field.key === "status" || field.key.endsWith(".status");

            return (
              <DrawerDetailField
                key={`${field.key}-${field.label}`}
                label={field.mandatory ? `${field.label} *` : field.label}
                value={
                  isStatusField
                    ? undefined
                    : renderDetailValue(row, field.key, field.label)
                }
                valueNode={
                  isStatusField ? <StatusBadge status={status} /> : undefined
                }
              />
            );
          })}
        </DrawerDetailGrid>

        {isDRSApproval && (
          <Button
            mt={4}
            variant="outline"
            size="sm"
            {...neutralOutlineButtonStyle}
            onClick={() => setDrsPrintOpen(true)}
          >
            <FiPrinter size={16} />
            View / Print DRS
          </Button>
        )}
      </DrawerSectionCard>

      <DrawerSectionCard title="Supporting Documents">
        <SupportingDocumentsUpload
          key={`${config.title}-${String(primaryValue)}`}
        />
      </DrawerSectionCard>

      <DrawerSectionCard title="Remarks">
        <Textarea
          value={remarks}
          onChange={(e) => setRemarks(e.target.value)}
          placeholder="Add remarks before approving or denying..."
          minH="80px"
          resize="vertical"
          disabled={!isPending}
        />
      </DrawerSectionCard>

      {isPending ? (
        <>
          <Separator />

          <HStack
            gap={3}
            position={{ base: "sticky", md: "static" }}
            bottom={{ base: 0, md: "auto" }}
            bg="bg"
            py={{ base: 3, md: 0 }}
            zIndex={1}
          >
            <Button
              flex="1"
              variant="outline"
              {...destructiveOutlineButtonStyle}
              onClick={() => onDeny?.(row, remarks)}
            >
              Deny
            </Button>

            <Button
              flex="1"
              {...brandButtonStyle}
              onClick={() => onApprove?.(row, remarks)}
            >
              Approve
            </Button>
          </HStack>
        </>
      ) : (
        <Text fontSize="sm" color="fg.muted">
          This request has already been {String(status).toLowerCase()}.
        </Text>
      )}

      {isDRSApproval && (
        <DRSPrintModal
          open={drsPrintOpen}
          onClose={() => setDrsPrintOpen(false)}
          row={row}
        />
      )}
    </VStack>
  );
}
