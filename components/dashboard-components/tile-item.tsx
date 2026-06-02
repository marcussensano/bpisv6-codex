import { Box, Flex, Strong } from "@chakra-ui/react";
import { IconType } from "react-icons";
import { OSPBadge } from "../common/badge/badge";
import { LuArrowDown, LuArrowUp } from "react-icons/lu";
import { Body, Small } from "st-peter-ui";
import { Tooltip } from "../ui/tooltip";
import { BRAND_COLORS } from "@/lib/theme/brand-colors";
import {
  STANDARD_CARD_ELEVATION_TOKENS,
  STANDARD_RADIUS,
  STANDARD_SIZES,
} from "@/lib/theme/standard-design-tokens";

export const TileItem = ({
  Icon,
  title,
  value,
  monthOverMonthPercentage,
  order = "asc",
}: {
  Icon: IconType;
  title: string;
  value: string;
  monthOverMonthPercentage: number;
  order?: "asc" | "desc";
}) => {
  return (
    <Box
      bg={BRAND_COLORS.white}
      borderRadius={STANDARD_RADIUS.md}
      boxShadow={STANDARD_CARD_ELEVATION_TOKENS.default.shadow}
      p={STANDARD_SIZES.card.desktopPadding}
    >
      <Flex gap={5} justify={"space-between"}>
        <Box my={2} mr={10} borderRadius={STANDARD_RADIUS.md}>
          <Icon size={"35px"} color="var(--chakra-colors-primary)" />
        </Box>
        <Flex my={1} align={"end"} direction={"column"}>
          <Tooltip content=""></Tooltip>
            <OSPBadge
              type={
                order === "asc"
                  ? monthOverMonthPercentage > 0
                    ? "success"
                    : "danger"
                  : monthOverMonthPercentage > 0
                    ? "danger"
                    : "success"
              }
              size={"md"}
            >
              {monthOverMonthPercentage > 0 ? (
                <LuArrowUp />
              ) : monthOverMonthPercentage === 0 ? null : (
                <LuArrowDown />
              )}{" "}
              {monthOverMonthPercentage.toFixed(2) + "%"}
            </OSPBadge>
          <Small textAlign={"end"} color={"gray.500"}>
            vs previous month
          </Small>
        </Flex>
      </Flex>

      <Body>{title}</Body>

      <Flex gap={5} my={5}>
        <Strong fontSize={"4xl"} color={"gray.700"}>
          {value}
        </Strong>
      </Flex>
    </Box>
  );
};
