import { Box, Flex, VStack, Strong } from "@chakra-ui/react";
import { FaRegFileAlt } from "react-icons/fa";
import { Badge } from "../badge/badge";
import { PlanDetailType } from "@/components/plan-management/planholders/planholders.types";
import { BRAND_COLORS } from "@/lib/theme/brand-colors";
import {
  STANDARD_RADIUS,
  STANDARD_SHADOWS,
} from "@/lib/theme/standard-design-tokens";
import { Small } from "st-peter-ui";

export function LPANumberButton({
  plan,
  isSelected,
  onClick,
}: {
  plan: PlanDetailType;
  isSelected: boolean;
  onClick: () => void;
}) {
  return (
    <Flex
      as="button"
      aria-pressed={isSelected}
      key={plan.lpaNumber}
      align="flex-start"
      justify="flex-start"
      width={"full"}
      borderRadius={STANDARD_RADIUS.md}
      borderWidth="1px"
      borderColor={isSelected ? BRAND_COLORS.primaryGreen : "gray.200"}
      borderInlineStartWidth="3px"
      borderInlineStartColor={
        isSelected ? BRAND_COLORS.primaryGreen : "transparent"
      }
      cursor={"pointer"}
      boxShadow={isSelected ? STANDARD_SHADOWS.level1 : "none"}
      p={{ base: 3, md: 4 }}
      gap={3}
      _hover={{
        bg: BRAND_COLORS.successBg,
        borderColor: BRAND_COLORS.primaryGreen,
      }}
      onClick={onClick}
      bg={isSelected ? BRAND_COLORS.successBg : "white"}
      textAlign="left"
      transition="150ms ease-out"
    >
      <Box
        p={2}
        borderRadius={STANDARD_RADIUS.md}
        bg={isSelected ? BRAND_COLORS.white : BRAND_COLORS.successBg}
        flexShrink={0}
      >
        <FaRegFileAlt size={18} color={BRAND_COLORS.primaryGreen} />
      </Box>
      <VStack gap={1} align="stretch" minW={0} flex="1" cursor="pointer">
        <Flex justify="space-between" align="center" gap={2} wrap="wrap">
          <Strong
            color="gray.800"
            wordBreak="break-word"
            overflowWrap="anywhere"
          >
            {plan.lpaNumber}
          </Strong>
          <Badge type={plan.accountStatus === "LAPSED" ? "warning" : "success"}>
            {plan.accountStatus}
          </Badge>
        </Flex>
        <Small color="gray.500" wordBreak="break-word" overflowWrap="anywhere">
          {plan.planDescription} / {plan.planClass} / PHP{" "}
          {plan.contractPrice.toLocaleString()}
        </Small>
      </VStack>
    </Flex>
  );
}
