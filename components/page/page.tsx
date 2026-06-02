"use client";
import {
  Box,
  Grid,
  GridItem,
  Separator,
  Show,
  Span,
  useBreakpointValue,
} from "@chakra-ui/react";
import {
  BaseHeading,
  Body,
  Breadcrumb,
  BreadcrumbItemType,
  H3,
  H4,
  Small,
} from "st-peter-ui";
import {
  PDF_PAGE_LAYOUT_TOKENS,
  PAGE_PADDING,
  RESPONSIVE_LAYOUT_TOKENS,
} from "@/lib/theme/layout-tokens";

export interface PageProps {
  breadcrumbItems: BreadcrumbItemType[];
  actionComponent?: React.ReactNode;
  title: string;
  description?: string;
  children?: React.ReactNode;
  compactHeader?: boolean;
}

export function Page(props: PageProps) {
  const isMobile = useBreakpointValue({ base: true, md: false });
  return (
    <Box
      w={"full"}
      maxW={PDF_PAGE_LAYOUT_TOKENS.contentWidth.desktop.max}
      mx="auto"
      px={{ base: PAGE_PADDING.base, md: PAGE_PADDING.md, lg: PAGE_PADDING.lg }}
      mt={RESPONSIVE_LAYOUT_TOKENS.navigationOffset.base}
      mb={RESPONSIVE_LAYOUT_TOKENS.navigationOffset.base}
    >
      <Breadcrumb items={props.breadcrumbItems} />
      {props.actionComponent && (
        <Grid
          templateColumns={{ base: "1fr", lg: "repeat(3, minmax(0, 1fr))" }}
          columnGap={5}
          rowGap={3}
          alignItems="start"
        >
          <GridItem width={"full"} colSpan={{ base: 1, lg: 2 }} minW={0}>
            <Span
              py={
                props.compactHeader
                  ? { base: 3, md: 4 }
                  : isMobile
                    ? PAGE_PADDING.base
                    : PAGE_PADDING.md
              }
              display={"block"}
            >
              {props.compactHeader ? (
                <Body color="gray.500">{props.title}</Body>
              ) : (
                <H3 color="gray.solid">{props.title}</H3>
              )}
              <Show when={props.description}>
                <Body color={"gray.fg"} mt={2}>
                  {props.description}
                </Body>
              </Show>
            </Span>
          </GridItem>
          <GridItem
            colSpan={1}
            width={"full"}
            justifyItems={"end"}
            alignItems={"center"}
            display={"grid"}
          >
            {props.actionComponent}
          </GridItem>
        </Grid>
      )}
      {!props.actionComponent && (
        <Span
          py={
            props.compactHeader
              ? { base: 3, md: 4 }
              : isMobile
                ? PAGE_PADDING.base
                : PAGE_PADDING.md
          }
          display={"block"}
        >
          {props.compactHeader ? (
            <Body color="gray.500">{props.title}</Body>
          ) : (
            <H3 color="gray.solid">{props.title}</H3>
          )}
          <Show when={props.description}>
            <Body color={"gray.fg"} mt={2}>
              {props.description}
            </Body>
          </Show>
        </Span>
      )}
      {props.children}
    </Box>
  );
}
