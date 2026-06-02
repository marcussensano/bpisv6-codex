import { Flex, Grid, GridItem, Strong } from "@chakra-ui/react";
import { ReactNode } from "react";
import { Small } from "st-peter-ui";

export interface CompactDetailItem {
  label: ReactNode;
  value: ReactNode;
  fullWidth?: boolean;
}

export function CompactDetailTable({ items }: { items: CompactDetailItem[] }) {
  return (
    <Grid
      templateColumns={{ base: "1fr", md: "repeat(2, minmax(0, 1fr))" }}
      columnGap={{ base: 0, md: 8 }}
    >
      {items.map((item, index) => (
        <GridItem
          key={index}
          gridColumn={item.fullWidth ? "1 / -1" : undefined}
          minW={0}
          py={{ base: 1, md: 1.5 }}
        >
          <Flex
            direction={{ base: "row", md: "column" }}
            align={{ base: "flex-start", md: "stretch" }}
            justify="space-between"
            gap={{ base: 4, md: 0.5 }}
            minW={0}
          >
            <Small color="gray.500" lineHeight="short" flexShrink={0}>
              {item.label}
            </Small>
            <Strong
              display="block"
              mt={{ base: 0, md: 0.5 }}
              color="gray.700"
              fontSize={{ base: "xs", md: "sm" }}
              lineHeight="1.35"
              textAlign={{ base: "right", md: "left" }}
              wordBreak="break-word"
              overflowWrap="anywhere"
              flex="1"
              minW={0}
            >
              {item.value}
            </Strong>
          </Flex>
        </GridItem>
      ))}
    </Grid>
  );
}
