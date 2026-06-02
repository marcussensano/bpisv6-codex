// Created By: JLO
import { Box, Flex, Separator } from "@chakra-ui/react";
import React from "react";
import {
  STANDARD_CARD_ELEVATION_TOKENS,
  STANDARD_RADIUS,
  STANDARD_SIZES,
} from "@/lib/theme/standard-design-tokens";
import SectionTitle from "../texts/SectionTitle";

const ButtonSection = ({ children }: { children: React.ReactNode }) => {
  return (
    <Flex
      gap={1}
      wrap="wrap"
      justify={{
        base: "flex-start",
        md: "flex-end",
      }}
      w={{
        base: "full",
        md: "auto",
      }}
    >
      {children}
    </Flex>
  );
};

const MainContent = ({ children }: { children: React.ReactNode }) => {
  return <Box flex="1">{children}</Box>;
};

const Root = ({
  title,
  children,
}: {
  title?: string | null;
  children: React.ReactNode;
}) => {
  let buttonSection: React.ReactNode = null;
  let mainContent: React.ReactNode = null;

  React.Children.forEach(children, (child) => {
    if (React.isValidElement(child)) {
      if (child.type === ButtonSection) buttonSection = child;
      if (child.type === MainContent) mainContent = child;
    }
  });

  return (
    <Box
      w="full"
      h="full"
      display="flex"
      flexDirection="column"
      p={{
        base: STANDARD_SIZES.card.mobilePadding,
        md: STANDARD_SIZES.card.desktopPadding,
      }}
      borderRadius={STANDARD_RADIUS.md}
      borderWidth={1}
      borderColor="gray.200"
      boxShadow={STANDARD_CARD_ELEVATION_TOKENS.default.shadow}
    >
      {title && (
        <>
          <Flex
            align={{
              base: "stretch",
              md: "center",
            }}
            justify="space-between"
            direction={{
              base: "column",
              md: "row",
            }}
            gap={{
              base: 2,
              md: 3,
            }}
          >
            <Box minW={0}>
              <SectionTitle>{title}</SectionTitle>
            </Box>

            {buttonSection}
          </Flex>

          <Separator
            my={{
              base: 2.5,
              md: 2,
            }}
          />
        </>
      )}

      {mainContent}
    </Box>
  );
};

const Card = { Root, ButtonSection, MainContent };

export default Card;
