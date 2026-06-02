"use client";

import { Flex } from "@chakra-ui/react";
import React, { ReactNode, useEffect, useState } from "react";
import { useStickyNavbar } from "./sticky-navbar-context";
import { BRAND_COLORS } from "@/lib/theme/brand-colors";
import {
  STANDARD_RADIUS,
  STANDARD_SHADOWS,
  STANDARD_SPACING,
  STANDARD_TRANSITIONS,
} from "@/lib/theme/standard-design-tokens";

export const StickyNavbar = ({ children }: { children: ReactNode }) => {
  const refParent = useStickyNavbar();
  const [hidden, setHidden] = useState(false);
  const [isDockedToBottom, setIsDockedToBottom] = useState(false);

  useEffect(() => {
    const elParent = refParent?.current;

    if (!elParent) return;

    const prevScrollRef = { current: elParent.scrollTop };

    const onScroll = () => {
      const current = elParent.scrollTop;
      const distanceFromBottom =
        elParent.scrollHeight - elParent.clientHeight - current;
      const atBottom = distanceFromBottom <= 8;

      setIsDockedToBottom(atBottom);

      if (atBottom) {
        setHidden(false);
        prevScrollRef.current = current;
        return;
      }

      if (current < 24 || prevScrollRef.current - current > 4) {
        setHidden(false);
      } else if (current - prevScrollRef.current > 4) {
        setHidden(true);
      }

      prevScrollRef.current = current;
    };

    onScroll();
    elParent.addEventListener("scroll", onScroll);

    return () => elParent.removeEventListener("scroll", onScroll);
  }, [refParent]);

  return (
    <Flex
      as="nav"
      aria-label="Primary mobile navigation"
      position="fixed"
      left={STANDARD_SPACING.sm}
      right={STANDARD_SPACING.sm}
      bottom={
        isDockedToBottom
          ? "env(safe-area-inset-bottom)"
          : `calc(${STANDARD_SPACING.xs} + env(safe-area-inset-bottom))`
      }
      zIndex={900}
      maxW="560px"
      mx="auto"
      gap={1}
      p={1}
      transform={hidden ? "translateY(calc(100% + 28px))" : "translateY(0)"}
      opacity={hidden ? 0 : 1}
      pointerEvents={hidden ? "none" : "auto"}
      transition={`transform 200ms cubic-bezier(0.16, 1, 0.3, 1), opacity ${STANDARD_TRANSITIONS.hover}, bottom ${STANDARD_TRANSITIONS.standard}, box-shadow ${STANDARD_TRANSITIONS.standard}, border-radius ${STANDARD_TRANSITIONS.standard}`}
      bg="rgba(255, 255, 255, 0.96)"
      borderWidth="1px"
      borderColor={BRAND_COLORS.neutralBorder}
      borderTopRadius={STANDARD_RADIUS.xl}
      borderBottomRadius={isDockedToBottom ? "0" : STANDARD_RADIUS.xl}
      boxShadow={
        isDockedToBottom
          ? STANDARD_SHADOWS.level2
          : STANDARD_SHADOWS.level4
      }
      _motionReduce={{ transition: "none" }}
    >
      {children}
    </Flex>
  );
};
