import { BRAND_COLORS } from "@/lib/theme/brand-colors";
import { STANDARD_RADIUS } from "@/lib/theme/standard-design-tokens";
import { PlanDetailType } from "@/components/plan-management/planholders/planholders.types";
import {
  Box,
  Grid,
  Separator,
  Textarea,
  useBreakpointValue,
} from "@chakra-ui/react";
import { ReactNode } from "react";
import { Small } from "st-peter-ui";
import InfoItem from "../components/info-item/info-item";

function DetailSection({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <Box px={{ base: 4, md: 5 }} py={4}>
      <Small color="gray.500" fontWeight="700" textTransform="uppercase">
        {title}
      </Small>
      <Grid
        mt={3}
        templateColumns={{
          base: "1fr",
          md: "repeat(2, minmax(0, 1fr))",
          xl: "repeat(3, minmax(0, 1fr))",
        }}
        columnGap={4}
        rowGap={3}
        alignItems="start"
      >
        {children}
      </Grid>
    </Box>
  );
}

export function PlanDetailsPage({
  planDetails,
}: {
  planDetails: PlanDetailType;
}) {
  const isMobile = useBreakpointValue({ base: true, md: false });
  const orientation = isMobile ? "horizontal" : "vertical";

  return (
    <Box mx={{ base: -2, md: 0 }}>
      <DetailSection title="Status">
        <InfoItem
          label="Account Status"
          value={planDetails.accountStatus}
          orientation={orientation}
          color={
            planDetails.accountStatus === "LAPSED"
              ? BRAND_COLORS.warningText
              : BRAND_COLORS.primaryGreen
          }
        />
        <InfoItem
          label="Termination Status"
          value={planDetails.terminationStatus}
          orientation={orientation}
          color={
            planDetails.terminationStatus === "NOT YET TERMINATED"
              ? BRAND_COLORS.primaryGreen
              : BRAND_COLORS.destructiveRed
          }
        />
        <InfoItem
          label="Insurance Status"
          value={planDetails.isInsured ? "INSURED" : "NOT INSURED"}
          orientation={orientation}
        />
      </DetailSection>

      <Separator />

      <DetailSection title="Plan Information">
        <InfoItem
          label="Plan"
          value={planDetails.planDescription}
          orientation={orientation}
        />
        <InfoItem label="Mode" value={planDetails.mode} orientation={orientation} />
        <InfoItem
          label="Term"
          value={`${planDetails.term} YEARS`}
          orientation={orientation}
        />
        <InfoItem
          label="Plan Class"
          value={planDetails.planClass}
          orientation={orientation}
        />
        <InfoItem
          label="Account Class"
          value={planDetails.accountClass}
          orientation={orientation}
        />
        <InfoItem
          label="Plan Code"
          value={planDetails.planCode}
          orientation={orientation}
        />
      </DetailSection>

      <Separator />

      <DetailSection title="Financial">
        <InfoItem
          label="Contract Price"
          value={`PHP ${planDetails.contractPrice.toLocaleString()}`}
          orientation={orientation}
        />
        <InfoItem
          label="Installment Amount"
          value={`PHP ${planDetails.installmentAmount.toLocaleString()}`}
          orientation={orientation}
        />
        <InfoItem
          label="Total Amount Payable"
          value={`PHP ${planDetails.totalAmountPayable.toLocaleString()}`}
          orientation={orientation}
        />
      </DetailSection>

      <Separator />

      <DetailSection title="Dates & Branch">
        <InfoItem
          label="Effectivity Date"
          value={planDetails.effectivityDate.toLocaleDateString()}
          orientation={orientation}
        />
        <InfoItem
          label="New Effectivity Date"
          value={planDetails.newEffectivityDate.toLocaleDateString()}
          orientation={orientation}
        />
        <InfoItem
          label="Branch"
          value={planDetails.branch}
          orientation={orientation}
        />
        <InfoItem
          label="COFP Number"
          value={planDetails.cfpNumber ?? "N/A"}
          orientation={orientation}
        />
        <InfoItem
          label="COFP Date"
          value={planDetails.cfpDate?.toLocaleDateString() ?? "N/A"}
          orientation={orientation}
        />
        <InfoItem
          label="Service Only"
          value={planDetails.isServiceOnly ? "YES" : "NO"}
          orientation={orientation}
        />
        <InfoItem
          label="Sales Agent"
          value={planDetails.salesAgent1}
          orientation={orientation}
        />
        <InfoItem
          label="Sales Agent 2"
          value={planDetails.salesAgent2}
          orientation={orientation}
        />
      </DetailSection>

      <Separator />

      <Box px={{ base: 4, md: 5 }} py={4}>
        <Small color="gray.500" fontWeight="700" textTransform="uppercase">
          Remarks
        </Small>
        <Textarea
          minH={{ base: "144px", md: "96px" }}
          mt={3}
          borderRadius={STANDARD_RADIUS.md}
          borderColor={BRAND_COLORS.warningBorder}
          bg={BRAND_COLORS.warningBg}
          color="gray.800"
          placeholder="Planholder Remarks"
          readOnly
          value="NIP/MEMORIAL SERVICE ONLY;REINSTATED||LOPEZ BR. SOA BY:E.T SILVALA**flr FP-10/3/05CfpNo S05-005352 CfpDate 2005-12-22"
        />
      </Box>
    </Box>
  );
}
