import Card from "@/components/cards/Card";
import { BRAND_COLORS } from "@/lib/theme/brand-colors";
import { Avatar, Box, Flex, Separator, Strong, Tabs } from "@chakra-ui/react";
import { Body } from "st-peter-ui";
import { Badge } from "../components/badge/badge";
import {
  CompactDetailItem,
  CompactDetailTable,
} from "../components/compact-detail-table/compact-detail-table";
import { Address } from "./address-info";
import { PlanholderInfoProps } from "./planholder-info";

interface PlanholderSummaryProps {
  planholder?: PlanholderInfoProps;
  addresses?: Address[];
  contacts?: {
    Email: string[];
    MobileNo: string[];
    LandlineNo: string[];
  };
}

function formatAddress(address?: Address) {
  if (!address) return "-";

  return [
    address.addressNo,
    address.street,
    address.barangay,
    address.district,
    address.city,
    address.province,
    address.zipCode,
  ]
    .filter(Boolean)
    .join(", ");
}

export function PlanholderSummary({
  planholder,
  addresses,
  contacts,
}: PlanholderSummaryProps) {
  const name = planholder
    ? `${planholder.firstName} ${planholder.lastName}`
    : "-";
  const personalItems: CompactDetailItem[] = [
    { label: "Nationality", value: planholder?.nationality ?? "-" },
    {
      label: "Date of Birth",
      value: planholder?.dateOfBirth?.toLocaleDateString() ?? "-",
    },
    { label: "Place of Birth", value: planholder?.placeOfBirth ?? "-" },
    { label: "Civil Status", value: planholder?.civilStatus ?? "-" },
    {
      label: "Naturalization Date",
      value: planholder?.naturalizationDate?.toLocaleDateString() ?? "-",
    },
    { label: "Height", value: planholder?.height ?? "-" },
    {
      label: "Weight",
      value: planholder?.weight ? `${planholder.weight} KG` : "-",
    },
  ];
  const contactItems: CompactDetailItem[] = [
    { label: "Mobile", value: contacts?.MobileNo[0] ?? "-" },
    { label: "Email", value: contacts?.Email[0] ?? "-" },
    { label: "Landline", value: contacts?.LandlineNo[0] ?? "-" },
  ];
  const employmentItems: CompactDetailItem[] = [
    { label: "Employer", value: planholder?.employerName ?? "-" },
    {
      label: "Employment Status",
      value: planholder?.employmentStatus ?? "-",
    },
    { label: "TIN", value: planholder?.tin ?? "-" },
    { label: "SSS/GSIS Number", value: planholder?.securityNo ?? "-" },
    { label: "Source of Fund", value: planholder?.sourceOfFund ?? "-" },
  ];
  const addressItems: CompactDetailItem[] = addresses?.length
    ? addresses.map((address) => ({
        label: (
          <Flex align="center" gap={2} wrap="wrap">
            <Box as="span">
              {address.addressType === "RESIDENCE" ? "Home" : "Office"}
            </Box>
            {address.isMailAddress && (
              <Badge type="info">Mail / Collect At</Badge>
            )}
          </Flex>
        ),
        value: formatAddress(address),
        fullWidth: true,
      }))
    : [{ label: "Address", value: "-", fullWidth: true }];

  return (
    <Card.Root>
      <Card.MainContent>
        {/* <Flex align="center" gap={3} minW={0}>
          <Avatar.Root
            size="lg"
            bg={BRAND_COLORS.successBg}
            borderWidth="1px"
            borderColor={BRAND_COLORS.primaryGreen}
            flexShrink={0}
          >
            <Avatar.Fallback color={BRAND_COLORS.darkGreen} name={name} />
          </Avatar.Root>
          <Box minW={0} flex="1">
            <Flex align="center" gap={2} wrap="wrap">
              <Strong
                color="gray.800"
                wordBreak="break-word"
                overflowWrap="anywhere"
              >
                {name}
              </Strong>
              <Badge type="success">Insurable</Badge>
            </Flex>
            <Body
              color="gray.500"
              mt={1}
              wordBreak="break-word"
              overflowWrap="anywhere"
            >
              {summaryLine || "-"}
            </Body>
          </Box>
        </Flex> 

        <Separator my={4} />*/}

        <Tabs.Root defaultValue="personal" variant="line">
          <Box overflowX="auto" mx={{ base: -1, md: 0 }}>
            <Tabs.List
              borderBottomWidth="1px"
              borderBottomColor="gray.200"
              display={{ base: "inline-flex", md: "flex" }}
              minW={{ base: "max-content", md: "0" }}
              w={{ md: "full" }}
            >
              <Tabs.Trigger
                value="personal"
                color="gray.600"
                fontWeight="500"
                px={{ base: 3, md: 4 }}
                whiteSpace="nowrap"
                _selected={{
                  color: BRAND_COLORS.primaryGreen,
                  borderBottomColor: BRAND_COLORS.primaryGreen,
                  fontWeight: "600",
                }}
              >
                Personal
              </Tabs.Trigger>
              <Tabs.Trigger
                value="contact"
                color="gray.600"
                fontWeight="500"
                px={{ base: 3, md: 4 }}
                whiteSpace="nowrap"
                _selected={{
                  color: BRAND_COLORS.primaryGreen,
                  borderBottomColor: BRAND_COLORS.primaryGreen,
                  fontWeight: "600",
                }}
              >
                Contact
              </Tabs.Trigger>
              <Tabs.Trigger
                value="address"
                color="gray.600"
                fontWeight="500"
                px={{ base: 3, md: 4 }}
                whiteSpace="nowrap"
                _selected={{
                  color: BRAND_COLORS.primaryGreen,
                  borderBottomColor: BRAND_COLORS.primaryGreen,
                  fontWeight: "600",
                }}
              >
                Address
              </Tabs.Trigger>
              <Tabs.Trigger
                value="employment"
                color="gray.600"
                fontWeight="500"
                px={{ base: 3, md: 4 }}
                whiteSpace="nowrap"
                _selected={{
                  color: BRAND_COLORS.primaryGreen,
                  borderBottomColor: BRAND_COLORS.primaryGreen,
                  fontWeight: "600",
                }}
              >
                Employment
              </Tabs.Trigger>
            </Tabs.List>
          </Box>

          <Tabs.Content value="personal" pt={3}>
            <CompactDetailTable items={personalItems} />
          </Tabs.Content>

          <Tabs.Content value="contact" pt={3}>
            <CompactDetailTable items={contactItems} />
          </Tabs.Content>

          <Tabs.Content value="address" pt={3}>
            <CompactDetailTable items={addressItems} />
          </Tabs.Content>

          <Tabs.Content value="employment" pt={3}>
            <CompactDetailTable items={employmentItems} />
          </Tabs.Content>
        </Tabs.Root>
      </Card.MainContent>
    </Card.Root>
  );
}
