"use client";
import { Box, Tabs } from "@chakra-ui/react";
import { ReactNode, useState } from "react";
import { IconType } from "react-icons";
import { BRAND_COLORS } from "@/lib/theme/brand-colors";

export interface TabItem {
  icon: IconType;
  label: string;
  value: string;
  page: ReactNode;
}

export function Tab({ tabItems }: { tabItems: TabItem[] }) {
  const [selectedTab, setSelectedTab] = useState(tabItems[0].value);

  return (
    <Tabs.Root
      value={selectedTab}
      onValueChange={(e) => setSelectedTab(e.value)}
      variant="enclosed"
      defaultValue={"plan-details"}
      maxW={"full"}
    >
      <Box overflowX="auto" px={{ base: 1, md: 0 }} pt={2}>
        <Tabs.List
          display="inline-flex"
          minW="max-content"
          gap={0}
          px={{ base: 1, md: 3 }}
          borderBottomWidth="1px"
          borderBottomColor="gray.200"
        >
          {tabItems.map((tab) => {
            const TabIcon = tab.icon;

            return (
              <Tabs.Trigger
                key={tab.value}
                value={tab.value}
                textWrap="nowrap"
                minH="40px"
                px={{ base: 2, md: 3 }}
                color="gray.600"
                minW={0}
                _selected={{
                  fontWeight: "semibold",
                  color: BRAND_COLORS.primaryGreen,
                  borderBottomColor: BRAND_COLORS.primaryGreen,
                }}
              >
                <Box minW="10px">
                  <TabIcon size={15} />
                </Box>
                {tab.label}
              </Tabs.Trigger>
            );
          })}
        </Tabs.List>
      </Box>
      {tabItems.map((tab) => (
        <Tabs.Content key={tab.value} value={tab.value} px={{ base: 1, md: 2 }} minW={0}>
          {tab.page}
        </Tabs.Content>
      ))}
    </Tabs.Root>
  );
}
