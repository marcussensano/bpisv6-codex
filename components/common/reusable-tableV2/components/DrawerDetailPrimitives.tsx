"use client";

import * as React from "react";
import { Box, Grid, HStack, SimpleGrid, Text } from "@chakra-ui/react";

import { BRAND_COLORS } from "@/lib/theme/brand-colors";
import {
  STANDARD_CARD_ELEVATION_TOKENS,
  STANDARD_RADIUS,
  STANDARD_SIZES,
  STANDARD_SPACING,
} from "@/lib/theme/standard-design-tokens";

type DrawerDetailHeaderProps = {
  eyebrow: React.ReactNode;
  title: React.ReactNode;
  badge?: React.ReactNode;
};

type DrawerSectionCardProps = {
  title: string;
  children: React.ReactNode;
};

type DrawerDetailGridProps = {
  children: React.ReactNode;
};

type DrawerDetailFieldProps = {
  label: string;
  value?: React.ReactNode;
  valueNode?: React.ReactNode;
};

function normalizeTextValue(value: React.ReactNode) {
  if (value === null || value === undefined || value === false || value === "") {
    return "-";
  }

  if (typeof value === "string" || typeof value === "number") {
    return String(value);
  }

  return null;
}

function DrawerDetailFieldValue({
  value,
  align,
}: {
  value: React.ReactNode;
  align: "left" | "right";
}) {
  const textValue = normalizeTextValue(value);

  if (textValue !== null) {
    return (
      <Text
        fontSize="sm"
        fontWeight="500"
        color={BRAND_COLORS.neutralText}
        textAlign={align}
        overflow="hidden"
        textOverflow="ellipsis"
        whiteSpace={{ base: "nowrap", md: "normal" }}
        wordBreak={{ base: "normal", md: "break-word" }}
        minW={0}
        title={textValue}
      >
        {textValue}
      </Text>
    );
  }

  return (
    <Box
      minW={0}
      display="flex"
      justifyContent={align === "right" ? "flex-end" : "flex-start"}
      textAlign={align}
    >
      {value}
    </Box>
  );
}

export function DrawerDetailHeader({
  eyebrow,
  title,
  badge,
}: DrawerDetailHeaderProps) {
  const normalizedTitle = normalizeTextValue(title);

  return (
    <HStack align="start" justify="space-between" gap={3}>
      <Box minW={0}>
        <Text fontSize="xs" color="fg.muted" fontWeight="medium">
          {eyebrow}
        </Text>

        <Text
          mt={1}
          fontSize="lg"
          fontWeight="semibold"
          color={BRAND_COLORS.neutralText}
          lineClamp={2}
          wordBreak="break-word"
        >
          {normalizedTitle ?? title}
        </Text>
      </Box>

      {badge ? (
        <Box flexShrink={0} display="flex" justifyContent="flex-end">
          {badge}
        </Box>
      ) : null}
    </HStack>
  );
}

export function DrawerSectionCard({ title, children }: DrawerSectionCardProps) {
  return (
    <Box
      rounded={STANDARD_RADIUS.md}
      borderWidth="1px"
      borderColor="border.muted"
      bg="bg"
      p={{
        base: STANDARD_SIZES.card.mobilePadding,
        md: STANDARD_SIZES.card.desktopPadding,
      }}
      boxShadow={STANDARD_CARD_ELEVATION_TOKENS.default.shadow}
    >
      <Text
        fontSize="xs"
        fontWeight="semibold"
        color="fg.muted"
        textTransform="uppercase"
        letterSpacing="wider"
        mb={STANDARD_SPACING.sm}
      >
        {title}
      </Text>

      {children}
    </Box>
  );
}

export function DrawerDetailGrid({ children }: DrawerDetailGridProps) {
  return (
    <SimpleGrid
      columns={{ base: 1, md: 2 }}
      columnGap={STANDARD_SPACING.lg}
      rowGap={{ base: STANDARD_SPACING.sm, md: STANDARD_SPACING.md }}
    >
      {children}
    </SimpleGrid>
  );
}

export function DrawerDetailField({
  label,
  value,
  valueNode,
}: DrawerDetailFieldProps) {
  const content = valueNode ?? value;

  return (
    <Box minW={0}>
      <Grid
        display={{ base: "grid", md: "none" }}
        templateColumns="minmax(100px, max-content) minmax(0, 1fr)"
        columnGap="12px"
        alignItems="center"
        minW={0}
        w="full"
      >
        <Text color="gray.600" whiteSpace="nowrap" fontSize="sm">
          {label}
        </Text>

        <DrawerDetailFieldValue value={content} align="right" />
      </Grid>

      <Box display={{ base: "none", md: "block" }} minW={0}>
        <Text fontSize="xs" color="fg.muted" mb={1}>
          {label}
        </Text>

        <DrawerDetailFieldValue value={content} align="left" />
      </Box>
    </Box>
  );
}
