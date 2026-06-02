import { Button, Flex, Icon, Text } from "@chakra-ui/react";
import { IconType } from "react-icons";
import { BRAND_COLORS } from "@/lib/theme/brand-colors";
import {
  STANDARD_RADIUS,
  STANDARD_TRANSITIONS,
} from "@/lib/theme/standard-design-tokens";

export const StickyNavbarBtn = ({
  icon,
  activeIcon,
  isActive = false,
  onClick,
  title,
}: {
  icon: IconType;
  activeIcon?: IconType;
  isActive?: boolean;
  onClick: () => void;
  title: string;
}) => {
  return (
    <Button
      aria-current={isActive ? "page" : undefined}
      aria-label={title}
      type="button"
      variant="ghost"
      bg={isActive ? BRAND_COLORS.successBg : "transparent"}
      color={isActive ? BRAND_COLORS.darkGreen : "gray.600"}
      fontWeight="600"
      letterSpacing="0"
      flex="1"
      minW={0}
      h="52px"
      px={1}
      py={1.5}
      borderRadius={STANDARD_RADIUS.lg}
      onClick={onClick}
      transition={`background-color ${STANDARD_TRANSITIONS.hover}, color ${STANDARD_TRANSITIONS.hover}, transform ${STANDARD_TRANSITIONS.hover}`}
      _hover={{
        bg: isActive ? BRAND_COLORS.successBg : BRAND_COLORS.subtleBg,
        color: isActive ? BRAND_COLORS.darkGreen : BRAND_COLORS.neutralText,
      }}
      _active={{ transform: "scale(0.96)" }}
      _focusVisible={{
        outline: "2px solid",
        outlineColor: BRAND_COLORS.primaryGreen,
        outlineOffset: "2px",
      }}
      _motionReduce={{ transition: "none" }}
    >
      <Flex direction="column" align="center" justify="center" gap={0.5}>
        <Icon as={isActive && activeIcon ? activeIcon : icon} boxSize={4} />
        <Text
          as="span"
          fontSize="10px"
          lineHeight="1"
          fontWeight={isActive ? "700" : "600"}
          textTransform="uppercase"
          whiteSpace="nowrap"
        >
          {title}
        </Text>
      </Flex>
    </Button>
  );
};
