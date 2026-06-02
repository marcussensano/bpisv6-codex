import { Flex, FlexProps } from "@chakra-ui/react";
import {
  STANDARD_EMPTY_STATE_TOKENS,
  STANDARD_RADIUS,
  STANDARD_SPACING,
} from "@/lib/theme/standard-design-tokens";
import { Body, Small } from "st-peter-ui";

type EmptyStateProps = {
  title: string;
  description?: string;
} & FlexProps;

export const EmptyStateCard = ({
  title,
  description,
  children,
  ...props
}: EmptyStateProps) => {
  return (
    <Flex
      direction="column"
      align="center"
      justify="center"
      py={{
        base: STANDARD_SPACING.lg,
        md: STANDARD_SPACING.xl,
      }}
      px={STANDARD_SPACING.sm}
      border="1px dashed"
      borderColor="gray.200"
      borderRadius={STANDARD_RADIUS.md}
      textAlign="center"
      color="gray.500"
      gap={2}
      h={"full"}
      {...props}
    >
      <Body fontWeight={STANDARD_EMPTY_STATE_TOKENS.titleFontWeight}>
        {title}
      </Body>

      {description && (
        <Small fontWeight={STANDARD_EMPTY_STATE_TOKENS.descriptionFontWeight}>
          {description}
        </Small>
      )}

      {children}
    </Flex>
  );
};
