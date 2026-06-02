"use client";
import { BreadcrumbItemType, Body, H4 } from "st-peter-ui";
import {
  Avatar,
  Box,
  Carousel,
  Flex,
  Grid,
  Separator,
  Strong,
} from "@chakra-ui/react";
import { PlanholderInfoProps } from "./sections/planholder-info";
import { PendingRequests } from "./sections/pending-requests";
import { Address } from "./sections/address-info";
import { PlanholderLookup } from "../common/planholder-lookup/planholder-lookup";
import { redirect, useRouter } from "next/navigation";
import { ListOfPlans } from "./sections/list-of-plans";
import { PlanDetailType } from "../plan-management/planholders/planholders.types";
import {
  LuUserPen,
  LuReplace,
  LuTrendingUpDown,
  LuTrash2,
  LuFile,
} from "react-icons/lu";
import MenuButton, { MenuItemButton } from "../buttons/MenuButton";
import { MdPayment } from "react-icons/md";
import { useMessageDialog } from "../common/message-box/message-box-provider";
import { TbMoneybag } from "react-icons/tb";
import { Page } from "@/components/page/page";
import { BRAND_COLORS } from "@/lib/theme/brand-colors";
import {
  STANDARD_RADIUS,
  STANDARD_SHADOWS,
} from "@/lib/theme/standard-design-tokens";
import { Badge } from "./components/badge/badge";
import { PlanholderSummary } from "./sections/planholder-summary";

export interface Hyperlinks {
  payMyPlan?: string | undefined;
  changeOfMode?: string | undefined;
  returnedOfPremium?: string | undefined;
  claimApplication?: string | undefined;
  cashSurrenderedValue?: string | undefined;
  transferOfRights: string | undefined;
  reinstement: string | undefined;
}

export interface ActionFunctions {
  deletePlanFunction?: (lpaNumber: string) => void;
}

export interface PlanholderPageProps {
  breadcrumbItems: BreadcrumbItemType[];
  hyperlinks?: Hyperlinks;
  actionFunctions?: ActionFunctions;
  planholderInfo?: PlanholderInfoProps | undefined;
  planholderAddress?: Address[] | undefined;
  planholderContact?:
    | {
        personId: string;
        value: string;
        type: string;
      }[]
    | undefined;
  plans?: PlanDetailType[] | undefined;
}

const PlanOverviewItem = ({
  label,
  value,
  description,
  accent = BRAND_COLORS.primaryGreen,
}: {
  label: string;
  value: string;
  description?: string;
  accent?: string;
}) => {
  return (
    <Box
      bg={BRAND_COLORS.white}
      borderWidth="1px"
      borderColor="gray.200"
      borderRadius={STANDARD_RADIUS.md}
      boxShadow={STANDARD_SHADOWS.level1}
      p={{ base: 3, md: 4 }}
      minW={0}
      h="full"
      display="flex"
      flexDirection="column"
    >
      <Box
        color="gray.500"
        fontSize="xs"
        fontWeight="600"
        textTransform="uppercase"
      >
        {label}
      </Box>

      <Box
        color={accent}
        fontSize={{ base: "lg", md: "xl" }}
        fontWeight="700"
        wordBreak="break-word"
        overflowWrap="anywhere"
        mt={1}
      >
        {value}
      </Box>

      <Box minH={{ base: "18px", md: "22px" }} mt={1}>
        {description ? (
          <Body color="gray.500" fontSize={{ base: "xs", md: "sm" }}>
            {description}
          </Body>
        ) : null}
      </Box>
    </Box>
  );
};

export default function PlanholderProfilePage({
  props,
}: {
  props: PlanholderPageProps;
}) {
  const router = useRouter();
  const { messageBox } = useMessageDialog();
  const plans = props.plans ?? [];
  const activePlans = plans.filter((plan) => plan.accountStatus === "ACTIVE");
  const lapsedPlans = plans.filter((plan) => plan.accountStatus === "LAPSED");
  const totalContractValue = plans.reduce(
    (sum, plan) => sum + plan.contractPrice,
    0,
  );
  const contacts = {
    Email:
      props.planholderContact
        ?.filter((contact) => contact.type === "Email")
        .map((contact) => contact.value) ?? [],
    MobileNo:
      props.planholderContact
        ?.filter((contact) => contact.type === "MobileNo")
        .map((contact) => contact.value) ?? [],
    LandlineNo:
      props.planholderContact
        ?.filter((contact) => contact.type === "LandlineNo")
        .map((contact) => contact.value) ?? [],
  };
  const planholderName = props.planholderInfo
    ? `${props.planholderInfo.firstName} ${props.planholderInfo.lastName}`
    : "-";
  const overviewItems = [
    {
      label: "Total Plans",
      value: String(plans.length),
      description: `${activePlans.length} active / ${lapsedPlans.length} lapsed`,
    },
    {
      label: "Active Plans",
      value: String(activePlans.length),
    },
    {
      label: "Lapsed Plans",
      value: String(lapsedPlans.length),
      accent: BRAND_COLORS.warningText,
    },
    {
      label: "Contract Value",
      value: `PHP ${totalContractValue.toLocaleString()}`,
    },
  ];
  const mobileOverviewSlides = [
    overviewItems.slice(0, 2),
    overviewItems.slice(2, 4),
  ];

  const renderMenuItems = () => (
    <>
      <MenuItemButton
        icon={<LuUserPen />}
        label="Edit Planholder Info"
        itemKey="edit"
        value="edit"
        onClick={() => {
          redirect(
            `/plan-management/planholder/${props.planholderInfo?.personId}/edit`,
          );
        }}
      />
      <MenuItemButton
        icon={<LuTrash2 />}
        label="Delete Planholder"
        itemKey="delete"
        value="delete"
        onClick={() =>
          messageBox({
            title: "Unable to delete planholder.",
            message: "Unable to delete planholder with active plans.",
            confirmText: "Dismiss",
            variant: "error",
          })
        }
      />
      {props.hyperlinks && <Separator />}
      {props.hyperlinks && props.hyperlinks.payMyPlan && (
        <MenuItemButton
          icon={<MdPayment />}
          label="Pay My Plan"
          itemKey="pay-my-plan"
          value="pay-my-plan"
          onClick={() => redirect(props.hyperlinks?.payMyPlan ?? "")}
        />
      )}
      {props.hyperlinks && props.hyperlinks.changeOfMode && (
        <MenuItemButton
          icon={<LuReplace />}
          label="Change of Mode"
          itemKey="change-of-mode"
          value="change-of-mode"
          onClick={() => redirect(props.hyperlinks?.changeOfMode ?? "")}
        />
      )}
      {props.hyperlinks && props.hyperlinks.returnedOfPremium && (
        <MenuItemButton
          icon={<LuTrendingUpDown />}
          label="ROP Application"
          itemKey="return-of-premium"
          value="return-of-premium"
          onClick={() => redirect(props.hyperlinks?.returnedOfPremium ?? "")}
        />
      )}
      {props.hyperlinks && props.hyperlinks.claimApplication && (
        <MenuItemButton
          icon={<LuFile />}
          label="Claim Application"
          itemKey="claim-application"
          value="claim-application"
          onClick={() => redirect(props.hyperlinks?.claimApplication ?? "")}
        />
      )}
      {props.hyperlinks && props.hyperlinks.cashSurrenderedValue && (
        <MenuItemButton
          icon={<TbMoneybag />}
          label="CSV Application"
          itemKey="cash-surrendered-value"
          value="cash-surrendered-value"
          onClick={() => redirect(props.hyperlinks?.cashSurrenderedValue ?? "")}
        />
      )}
    </>
  );

  const summaryLine = [
    props.planholderInfo?.gender,
    getAge(props.planholderInfo?.dateOfBirth),
    props.planholderInfo?.civilStatus,
  ]
    .filter(Boolean)
    .join(" / ");

  function getAge(dateOfBirth?: Date) {
    if (!dateOfBirth) return "-";

    const today = new Date();
    let age = today.getFullYear() - dateOfBirth.getFullYear();
    const birthdayHasPassed =
      today.getMonth() > dateOfBirth.getMonth() ||
      (today.getMonth() === dateOfBirth.getMonth() &&
        today.getDate() >= dateOfBirth.getDate());

    if (!birthdayHasPassed) age--;

    return `${age} yrs`;
  }

  return (
    <Page breadcrumbItems={props.breadcrumbItems} title={"Account Summary"}>
      <Box
        bg={BRAND_COLORS.white}
        borderWidth="1px"
        borderColor="gray.200"
        borderRadius={STANDARD_RADIUS.md}
        boxShadow={STANDARD_SHADOWS.level1}
        p={{ base: 4, md: 5 }}
        mb={{ base: 4, md: 5 }}
      >
        <Flex direction="column" gap={{ base: 4, md: 5 }} minW={0}>
          {props.planholderInfo ? (
            <>
              <Flex
                direction={{ base: "column", md: "row" }}
                align={{ base: "stretch", md: "flex-start" }}
                justify="space-between"
                gap={{ base: 3, md: 4 }}
                minW={0}
              >
                <Flex
                  align="flex-start"
                  justify="space-between"
                  gap={3}
                  minW={0}
                  flex="1"
                  w="full"
                >
                  <Flex align="center" gap={3} minW={0} flex="1">
                    <Avatar.Root
                      size={{ base: "md", md: "lg" }}
                      bg={BRAND_COLORS.successBg}
                      borderWidth="1px"
                      borderColor={BRAND_COLORS.primaryGreen}
                      flexShrink={0}
                    >
                      <Avatar.Fallback
                        color={BRAND_COLORS.darkGreen}
                        name={planholderName}
                      />
                    </Avatar.Root>

                    <Box minW={0} flex="1">
                      <Body
                        color="gray.500"
                        mb={0.5}
                        fontSize={{ base: "xs", md: "sm" }}
                      >
                        {props.planholderInfo.personId}
                      </Body>

                      <Flex align="center" gap={2} wrap="wrap" minW={0}>
                        <Strong
                          color="gray.800"
                          fontSize={{ base: "sm", md: "md" }}
                          lineHeight="1.25"
                          wordBreak="break-word"
                          overflowWrap="anywhere"
                        >
                          {planholderName}
                        </Strong>

                        <Badge type="success">Insurable</Badge>
                      </Flex>

                      <Body
                        color="gray.500"
                        mt={1}
                        fontSize={{ base: "xs", md: "sm" }}
                        lineHeight="1.35"
                        wordBreak="break-word"
                        overflowWrap="anywhere"
                      >
                        {summaryLine || "-"}
                      </Body>
                    </Box>
                  </Flex>

                  {/* Mobile menu beside planholder header */}
                  <Box display={{ base: "block", md: "none" }} flexShrink={0}>
                    <MenuButton>{renderMenuItems()}</MenuButton>
                  </Box>
                </Flex>

                <Flex
                  direction="column"
                  align={{ base: "stretch", md: "flex-end" }}
                  gap={2}
                  w={{ base: "full", md: "360px" }}
                  flexShrink={0}
                >
                  <Box w="full" minW={0}>
                    <PlanholderLookup
                      onSelectChange={(e) =>
                        router.push(
                          `/plan-management/planholder/${e?.personId}`,
                        )
                      }
                    />
                  </Box>

                  {/* Desktop menu under lookup */}
                  <Box display={{ base: "none", md: "block" }}>
                    <MenuButton>{renderMenuItems()}</MenuButton>
                  </Box>
                </Flex>
              </Flex>

              <Separator />

              <Box display={{ base: "block", md: "none" }}>
                <Carousel.Root slideCount={mobileOverviewSlides.length}>
                  <Carousel.Control w="full">
                    <Carousel.ItemGroup w="full">
                      {mobileOverviewSlides.map((slide, index) => (
                        <Carousel.Item key={index} index={index} minW={0}>
                          <Grid
                            templateColumns="repeat(2, minmax(0, 1fr))"
                            gap={3}
                            w="full"
                          >
                            {slide.map((item) => (
                              <PlanOverviewItem
                                key={item.label}
                                label={item.label}
                                value={item.value}
                                description={item.description}
                                accent={item.accent}
                              />
                            ))}
                          </Grid>
                        </Carousel.Item>
                      ))}
                    </Carousel.ItemGroup>
                  </Carousel.Control>
                  <Carousel.Indicators
                    mt={3}
                    justifyContent="center"
                    transition="width 0.2s ease-in-out"
                    boxSize="2"
                    opacity="0.45"
                    _current={{
                      width: "8",
                      bg: BRAND_COLORS.primaryGreen,
                      opacity: 1,
                    }}
                  />
                </Carousel.Root>
              </Box>

              <Box display={{ base: "none", md: "block" }}>
                <Grid
                  gap={{ base: 3, md: 4 }}
                  templateColumns={{
                    md: "repeat(2, minmax(0, 1fr))",
                    xl: "repeat(4, minmax(0, 1fr))",
                  }}
                  alignItems="start"
                >
                  {overviewItems.map((item) => (
                    <PlanOverviewItem
                      key={item.label}
                      label={item.label}
                      value={item.value}
                      description={item.description}
                      accent={item.accent}
                    />
                  ))}
                </Grid>
              </Box>
            </>
          ) : (
            <Box
              display="grid"
              placeItems="center"
              textAlign="center"
              py={{ base: 8, md: 10 }}
              px={{ base: 4, md: 6 }}
              minH={{ base: "220px", md: "260px" }}
            >
              <Box maxW="420px">
                <Box
                  mx="auto"
                  mb={4}
                  display="grid"
                  placeItems="center"
                  boxSize={{ base: "48px", md: "56px" }}
                  borderRadius={STANDARD_RADIUS.full}
                  bg="green.50"
                  color={BRAND_COLORS.primaryGreen}
                >
                  {/* Optional icon here */}
                </Box>

                <H4 color="gray.800" mb={2}>
                  No Planholder Selected
                </H4>

                <Body color="gray.500" fontSize={{ base: "sm", md: "md" }}>
                  Search and select a planholder using the lookup field to view
                  the account overview, plan details, and available actions.
                </Body>

                <Box mt={5} maxW="360px" mx="auto">
                  <PlanholderLookup
                    onSelectChange={(e) =>
                      router.push(`/plan-management/planholder/${e?.personId}`)
                    }
                  />
                </Box>
              </Box>
            </Box>
          )}
        </Flex>
      </Box>
      {props.planholderInfo ? (
        <ListOfPlans
          plans={props.plans ?? []}
          deletePlanFunction={props.actionFunctions?.deletePlanFunction}
          profileContent={
            <PlanholderSummary
              planholder={props.planholderInfo}
              addresses={props.planholderAddress}
              contacts={contacts}
            />
          }
          supportingContent={<PendingRequests />}
        />
      ) : null}
    </Page>
  );
}
