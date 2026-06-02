import React from "react";
import { DrsTotals } from "../data/payment.types";
import { Box, Grid, Text } from "@chakra-ui/react";
import Card from "@/components/cards/Card";
import LabelText from "@/components/texts/LabelText";
import { BRAND_COLORS } from "@/lib/theme/brand-colors";
import { STANDARD_SPACING } from "@/lib/theme/standard-design-tokens";

interface TotalSummaryCardProps {
  totals: DrsTotals;
  title?: string;
  format?: (value: number | undefined) => string;
  receivedKey?: keyof DrsTotals;
  expectedKey?: keyof DrsTotals;
  displayProp?: boolean;
  variant?: "card" | "plain";
}
export default function DrsPaymentSummary({
  totals,
  title = "Total Summary",
  format = (v) =>
    (v ?? 0).toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }),
  receivedKey = "net",
  expectedKey = "net",
  displayProp = false,
  variant = "card",
}: TotalSummaryCardProps) {
  if (!totals) return null;
  const received = totals[receivedKey] ?? 0;
  const expected = totals[expectedKey] ?? 0;
  const excessShort = received - expected;
  const content = (
    <>
      <Grid
        templateColumns={{
          base: "1fr",
          md: "repeat(2, minmax(0, 1fr))",
        }}
        columnGap={STANDARD_SPACING.sm}
        rowGap={STANDARD_SPACING.xs}
        alignItems="start"
      >
        {Object.entries(totals)
          .filter(([_, val]) => typeof val === "number")
          .map(([key, val]) => (
            <LabelText
              key={key}
              label={key.toUpperCase()}
              value={format(val as number)}
            />
          ))}
      </Grid>

      {/* Excess / Short */}
      {displayProp && (
        <Grid
          templateColumns={{
            base: "repeat(2, minmax(0, 1fr))",
            sm: "repeat(2, minmax(0, 1fr))",
            md: "repeat(3, minmax(0, 1fr))",
            lg: "repeat(4, minmax(0, 1fr))",
          }}
          columnGap={STANDARD_SPACING.sm}
          rowGap={STANDARD_SPACING.xs}
          alignItems="start"
          mt={{ base: STANDARD_SPACING.sm, md: STANDARD_SPACING.md }}
          pt={{ base: STANDARD_SPACING.xs, md: STANDARD_SPACING.sm }}
          borderTop="1px solid"
          borderColor={BRAND_COLORS.neutralBorder}
        >
          <Text
            color={BRAND_COLORS.neutralText}
            fontWeight="medium"
            fontSize={{ base: "sm", md: "md" }}
          >
            Excess / Short
          </Text>
          <Text
            fontWeight="bold"
            fontSize={{ base: "sm", md: "lg" }}
            textAlign="right"
          >
            {format(excessShort)}
          </Text>
        </Grid>
      )}
    </>
  );

  if (variant === "plain") {
    return (
      <Box mt={{ base: STANDARD_SPACING.sm, md: STANDARD_SPACING.md }}>
        {content}
      </Box>
    );
  }

  return (
    <Box mt={{ base: STANDARD_SPACING.sm, md: STANDARD_SPACING.md }}>
      <Card.Root title={title}>
        <Card.MainContent>{content}</Card.MainContent>
      </Card.Root>
    </Box>
  );
}
