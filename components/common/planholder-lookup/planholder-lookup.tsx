import React from "react";
import { LookupColumn, LookupField } from "../reusable-lookup/LookUpField";
import { PlanholderLookup as PlanholderLookupType } from "./planholder-lookup.type";
import { planholderLookup } from "@/app/plan-management/data/planholder-lookup";
import { Box } from "@chakra-ui/react";
import { BRAND_COLORS } from "@/lib/theme/brand-colors";

const salesAgentColumns: LookupColumn<PlanholderLookupType>[] = [
  { key: "personId", header: "Person ID" },
  { key: "lpaNumber", header: "LPA Number" },
  { key: "lastName", header: "Last Name" },
  { key: "firstName", header: "First Name" },
  { key: "middleName", header: "Middle Name" },
];

export function PlanholderLookup({
  value,
  onSelectChange,
}: {
  value?: PlanholderLookupType | undefined;
  onSelectChange?: (agent: PlanholderLookupType | undefined) => void;
}) {
  const [selectAgent, setSelectAgent] =
    React.useState<PlanholderLookupType | null>(value ?? null);
  return (
    <Box w="full" minW={0}>
      <LookupField<PlanholderLookupType>
        label=""
        placeholder="Search by LPA number or name..."
        modalTitle="Search Planholder"
        columns={salesAgentColumns}
        dataSource={planholderLookup}
        searchKeys={["lpaNumber", "firstName", "lastName", "middleName"]}
        onSelect={(e) => {
          onSelectChange?.(e ?? undefined);
          setSelectAgent(e);
        }}
        renderDisplay={(emp) => `${emp.lpaNumber}`}
        value={selectAgent}
        mobileItemConfig={{
          primaryText: (item) =>
            `${item.lastName}, ${item.firstName} ${item.middleName ?? ""}`.trim(),
          secondaryText: (item) => item.lpaNumber,
          tertiaryText: (item) => item.branch,
          badge: {
            getText: (item) => item.accountStatus,
            getBg: (item) =>
              item.accountStatus.toLowerCase() === "active"
                ? BRAND_COLORS.successBg
                : BRAND_COLORS.warningBg,
            getColor: (item) =>
              item.accountStatus.toLowerCase() === "active"
                ? BRAND_COLORS.darkGreen
                : BRAND_COLORS.warningText,
          },
          metaText: (item) => item.personId,
          avatar: {
            getText: (item) =>
              `${item.firstName?.[0] ?? ""}${item.lastName?.[0] ?? ""}`.toUpperCase(),
          },
        }}
      />
    </Box>
  );
}
