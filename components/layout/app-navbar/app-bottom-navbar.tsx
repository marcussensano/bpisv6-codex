"use client";

import { LuClipboardCheck } from "react-icons/lu";
import { StickyNavbar } from "./sticky-navbar";
import { StickyNavbarBtn } from "./sticky-navbar-btn";
import {
  RiBookShelfFill,
  RiBookShelfLine,
  RiDashboardFill,
  RiDashboardLine,
  RiUser2Fill,
  RiUser2Line,
} from "react-icons/ri";
import {
  Avatar,
  Dialog,
  VStack,
  CloseButton,
  Text,
  Button,
  Portal,
} from "@chakra-ui/react";
import { usePathname, useRouter } from "next/navigation";
import { PrimaryMdButton } from "st-peter-ui";
import { useState } from "react";
import { MdOutlinePayments, MdPayments } from "react-icons/md";
import { BRAND_COLORS } from "@/lib/theme/brand-colors";
import {
  STANDARD_RADIUS,
  STANDARD_SHADOWS,
} from "@/lib/theme/standard-design-tokens";

export function AppBottomNavBar() {
  const router = useRouter();
  const pathname = usePathname();
  const [profileOpen, setProfileOpen] = useState(false);
  const isRouteActive = (href: string) =>
    href === "/"
      ? pathname === href
      : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <>
      <StickyNavbar>
        <StickyNavbarBtn
          icon={RiDashboardLine}
          activeIcon={RiDashboardFill}
          isActive={isRouteActive("/")}
          onClick={() => router.push("/")}
          title="Home"
        />
        <StickyNavbarBtn
          icon={LuClipboardCheck}
          isActive={isRouteActive("/approvals")}
          onClick={() => router.push("/approvals")}
          title="Approvals"
        />
        <StickyNavbarBtn
          icon={RiBookShelfLine}
          activeIcon={RiBookShelfFill}
          isActive={isRouteActive("/document-management")}
          onClick={() => router.push("/document-management")}
          title="Docs"
        />
        <StickyNavbarBtn
          icon={MdOutlinePayments}
          activeIcon={MdPayments}
          isActive={isRouteActive("/payment")}
          onClick={() => router.push("/payment/encode-payment")}
          title="Payment"
        />
        <StickyNavbarBtn
          icon={RiUser2Line}
          activeIcon={RiUser2Fill}
          isActive={profileOpen || isRouteActive("/profile")}
          onClick={() => setProfileOpen(true)}
          title="Profile"
        />
      </StickyNavbar>

      <Dialog.Root
        open={profileOpen}
        onOpenChange={(event) => setProfileOpen(event.open)}
        size="md"
        placement="center"
      >
        <Portal>
          <Dialog.Backdrop />
          <Dialog.Positioner>
            <Dialog.Content
              borderRadius={STANDARD_RADIUS.xl}
              boxShadow={STANDARD_SHADOWS.level4}
            >
              <Dialog.Header>
                <Dialog.Title>Profile</Dialog.Title>
              </Dialog.Header>
              <Dialog.Body as={VStack} gap={6} py={6}>
                <Avatar.Root size="xl">
                  <Avatar.Image src="/images/profile.jpg" alt="Profile" />
                  <Avatar.Fallback name="Yhuan Shin Tejima" />
                </Avatar.Root>

                <VStack gap={1}>
                  <Text fontSize="lg" fontWeight="bold">
                    Yhuan Shin Tejima
                  </Text>
                  <Text fontSize="sm" color="gray.600">
                    SPLPI-01-123456789
                  </Text>
                </VStack>

                <VStack gap={3} w="full" pt={2}>
                  <PrimaryMdButton
                    w="full"
                    onClick={() => {
                      router.push("/profile");
                      setProfileOpen(false);
                    }}
                  >
                    Manage Account
                  </PrimaryMdButton>
                  <Button
                    w="full"
                    borderColor={BRAND_COLORS.destructiveRed}
                    color={BRAND_COLORS.destructiveRed}
                    variant="outline"
                    onClick={() => {
                      localStorage.removeItem("user");
                      setProfileOpen(false);
                      window.location.assign("/");
                    }}
                  >
                    Sign Out
                  </Button>
                </VStack>
              </Dialog.Body>
              <Dialog.CloseTrigger asChild>
                <CloseButton size="md" />
              </Dialog.CloseTrigger>
            </Dialog.Content>
          </Dialog.Positioner>
        </Portal>
      </Dialog.Root>
    </>
  );
}
