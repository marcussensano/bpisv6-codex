"use client";

import * as React from "react";
import { Box, Button, Text } from "@chakra-ui/react";
import { AlertCircle, Inbox, LoaderCircle } from "lucide-react";

import { BRAND_COLORS } from "@/lib/theme/brand-colors";
import {
  STANDARD_BUTTON_STYLES,
  STANDARD_EMPTY_STATE_TOKENS,
  STANDARD_RADIUS,
  STANDARD_SPACING,
} from "@/lib/theme/standard-design-tokens";

type DataTableEmptyStateProps = {
  children?: React.ReactNode;
  title?: string;
  description?: string;
  variant?: "empty" | "loading" | "error";
  actionLabel?: string;
  onAction?: () => void;
};

export function DataTableEmptyState({
  children,
  title,
  description,
  variant = "empty",
  actionLabel,
  onAction,
}: DataTableEmptyStateProps) {
  if (children) {
    return <>{children}</>;
  }

  const isLoading = variant === "loading";
  const isError = variant === "error";
  const resolvedTitle =
    title ??
    (isLoading
      ? "Loading records..."
      : isError
        ? "Unable to load records"
        : "No Records Available");
  const resolvedDescription =
    description ??
    (isLoading
      ? "Please wait while the table updates."
      : isError
        ? "Try again or refresh the page."
        : "Try adjusting your search or filters.");
  const Icon = isLoading ? LoaderCircle : isError ? AlertCircle : Inbox;

  return (
    <Box
      display="grid"
      justifyItems="center"
      gap={2}
      py={STANDARD_SPACING.md}
      px={STANDARD_SPACING.sm}
      color="gray.600"
      textAlign="center"
    >
      <Box
        display="grid"
        placeItems="center"
        boxSize="40px"
        borderRadius={STANDARD_RADIUS.full}
        bg={isError ? BRAND_COLORS.errorBg : BRAND_COLORS.successBg}
        color={isError ? BRAND_COLORS.destructiveRed : BRAND_COLORS.primaryGreen}
      >
        <Icon size={20} aria-hidden="true" />
      </Box>

      <Text
        fontWeight={STANDARD_EMPTY_STATE_TOKENS.titleFontWeight}
        color={BRAND_COLORS.neutralText}
      >
        {resolvedTitle}
      </Text>

      <Text
        fontSize="sm"
        fontWeight={STANDARD_EMPTY_STATE_TOKENS.descriptionFontWeight}
        color="gray.500"
        maxW="360px"
      >
        {resolvedDescription}
      </Text>

      {onAction && actionLabel && (
        <Button
          mt={1}
          size="sm"
          variant={isError ? "outline" : "solid"}
          {...STANDARD_BUTTON_STYLES.md}
          bg={isError ? undefined : BRAND_COLORS.primaryGreen}
          color={isError ? BRAND_COLORS.primaryGreen : BRAND_COLORS.white}
          borderColor={BRAND_COLORS.primaryGreen}
          _hover={{
            bg: isError ? BRAND_COLORS.successBg : BRAND_COLORS.darkGreen,
            borderColor: BRAND_COLORS.darkGreen,
          }}
          type="button"
          onClick={onAction}
        >
          {actionLabel}
        </Button>
      )}
    </Box>
  );
}
