import Card from "@/components/cards/Card";
import { BRAND_COLORS } from "@/lib/theme/brand-colors";
import {
  STANDARD_BUTTON_STYLES,
  STANDARD_RADIUS,
  STANDARD_SHADOWS,
} from "@/lib/theme/standard-design-tokens";
import { PlanDetailType } from "@/components/plan-management/planholders/planholders.types";
import {
  Box,
  Button,
  Flex,
  Grid,
  GridItem,
  Input,
  InputGroup,
  Separator,
  useBreakpointValue,
} from "@chakra-ui/react";
import { ReactNode, useEffect, useMemo, useState } from "react";
import { FaRegFileAlt } from "react-icons/fa";
import { FiFileText } from "react-icons/fi";
import { GiMartyrMemorial } from "react-icons/gi";
import { HiOutlineDocumentCurrencyDollar } from "react-icons/hi2";
import { HiRefresh } from "react-icons/hi";
import { LiaHandHoldingUsdSolid } from "react-icons/lia";
import { LuCircleAlert, LuSearch, LuTrash, LuUsersRound } from "react-icons/lu";
import { MdHealthAndSafety } from "react-icons/md";
import { Body, Small } from "st-peter-ui";
import { Beneficiaries } from "../pages/beneficiaries";
import { EmptyState } from "../components/empty-state/empty-state";
import { HealthDeclaration } from "../pages/health-declaration";
import { LPANumberButton } from "../components/buttons/lpa-button";
import { PlanDetailsPage } from "../pages/plan-details";
import { StatementOfAccount } from "../pages/statement-of-accounts";
import { Tab } from "../components/tab/tab";
import { Badge } from "../components/badge/badge";
import { useMessageDialog } from "@/components/common/message-box/message-box-provider";

function getPlanBadgeType(
  status: string,
): "success" | "info" | "warning" | "danger" | undefined {
  if (status === "LAPSED") return "warning";
  if (status === "NOT YET TERMINATED" || status === "ACTIVE") return "success";
  if (status.includes("SERVICED")) return "info";
  return undefined;
}

function SelectedPlanPanel({
  planDetails,
  deletePlanFunction,
}: {
  planDetails: PlanDetailType;
  deletePlanFunction?: (lpaNumber: string) => void;
}) {
  const { messageBox } = useMessageDialog();
  const isMobile = useBreakpointValue({ base: true, md: false }) ?? false;
  const isLapsed = planDetails.accountStatus === "LAPSED";
  const canChangePlan = planDetails.terminationStatus === "NOT YET TERMINATED";
  const actionCount = Number(Boolean(deletePlanFunction)) + Number(canChangePlan);

  const actionButtons = (
    <Grid
      templateColumns={
        actionCount > 1
          ? { base: "repeat(2, minmax(0, 1fr))", md: "unset" }
          : "1fr"
      }
      gridAutoFlow={{ base: "row", md: "column" }}
      alignItems="stretch"
      gap={2}
      w={{ base: "full", md: "auto" }}
    >
      {deletePlanFunction && (
        <Button
          width={{ base: "full", md: "auto" }}
          size="sm"
          variant="outline"
          {...STANDARD_BUTTON_STYLES.md}
          color={BRAND_COLORS.destructiveRed}
          borderColor={BRAND_COLORS.destructiveRed}
          _hover={{ bg: BRAND_COLORS.errorBg }}
          onClick={async () => {
            const confirmed = await messageBox({
              title: "Delete Plan",
              message: `Are you sure you want to delete this plan? (${planDetails.lpaNumber})`,
              confirmText: "Delete",
              cancelText: "Cancel",
              variant: "confirmation",
            });

            if (confirmed) {
              deletePlanFunction?.(planDetails.lpaNumber);
            }
          }}
        >
          <LuTrash /> Delete Plan
        </Button>
      )}

      {isLapsed && canChangePlan && (
        <Button
          size="sm"
          w={{ base: "full", md: "auto" }}
          {...STANDARD_BUTTON_STYLES.md}
          bg={BRAND_COLORS.primaryGreen}
          color="white"
          _hover={{ bg: BRAND_COLORS.darkGreen }}
          onClick={() =>
            (window.location.href = `/plan-management/planholder/${planDetails.lpaNumber}/reinstatement`)
          }
        >
          <HiRefresh /> Reinstate Plan
        </Button>
      )}

      {!isLapsed && canChangePlan && (
        <Button
          size="sm"
          w={{ base: "full", md: "auto" }}
          {...STANDARD_BUTTON_STYLES.md}
          bg={BRAND_COLORS.primaryGreen}
          color="white"
          _hover={{ bg: BRAND_COLORS.darkGreen }}
          onClick={() =>
            (window.location.href = `/plan-management/planholder/${planDetails.lpaNumber}/transfer-of-rights`)
          }
        >
          <HiRefresh /> Transfer Plan
        </Button>
      )}
    </Grid>
  );

  return (
    <Box
      bg={BRAND_COLORS.white}
      borderWidth="1px"
      borderColor="gray.200"
      borderRadius={STANDARD_RADIUS.md}
      boxShadow={STANDARD_SHADOWS.level1}
      overflow="hidden"
      minW={0}
    >
      {isLapsed && (
        <Flex
          align="flex-start"
          gap={3}
          px={{ base: 4, md: 5 }}
          py={4}
          bg={BRAND_COLORS.warningBg}
          borderBottomWidth="1px"
          borderBottomColor={BRAND_COLORS.warningBorder}
          color={BRAND_COLORS.warningText}
        >
          <Box mt={0.5} flexShrink={0}>
            <LuCircleAlert size={20} />
          </Box>
          <Box>
            <Body fontWeight="700">This plan is lapsed.</Body>
            <Body mt={0.5}>
              Reinstatement request may be submitted for review.
            </Body>
          </Box>
        </Flex>
      )}

      <Box p={{ base: 4, md: 5 }}>
        <Flex
          align={{ base: "stretch", md: "center" }}
          justify="space-between"
          direction={{ base: "column", md: "row" }}
          gap={4}
          minW={0}
        >
          <Flex gap={3} align="center" minW={0}>
            <Box
              p={3}
              borderRadius={STANDARD_RADIUS.md}
              bg={BRAND_COLORS.successBg}
              flexShrink={0}
            >
              <FaRegFileAlt size={24} color={BRAND_COLORS.primaryGreen} />
            </Box>
            <Box minW={0}>
              <Small color="gray.500">
                {isMobile ? "LPA Number" : "Selected Plan"}
              </Small>
              <Box
                as="div"
                color="gray.800"
                fontSize={{ base: "2xl", md: "2xl" }}
                fontWeight="600"
                lineHeight="1.2"
                wordBreak="break-word"
                overflowWrap="anywhere"
              >
                {planDetails.lpaNumber}
              </Box>
              <Body
                color="gray.500"
                mt={1}
                wordBreak="break-word"
                overflowWrap="anywhere"
              >
                {planDetails.planDescription} / {planDetails.accountClass}
              </Body>
              <Flex gap={2} mt={2} wrap="wrap">
                <Badge type={getPlanBadgeType(planDetails.accountStatus)}>
                  {planDetails.accountStatus}
                </Badge>
                <Badge type={getPlanBadgeType(planDetails.terminationStatus)}>
                  {planDetails.terminationStatus}
                </Badge>
              </Flex>
            </Box>
          </Flex>

          <Box display={{ base: "none", md: "block" }}>{actionButtons}</Box>
        </Flex>
      </Box>

      <Separator />

      <Tab
        tabItems={[
          {
            icon: FiFileText,
            label: "Plan Details",
            value: "plan-details",
            page: <PlanDetailsPage planDetails={planDetails} />,
          },
          {
            icon: LuUsersRound,
            label: "Beneficiaries",
            value: "beneficiaries",
            page: (
              <Beneficiaries
                beneficiaries={[
                  {
                    personId: "PI10001",
                    lpaNumber: "L25053226I",
                    beneficiaryClass: "PRINCIPAL",
                    lastName: "DELA ROSA",
                    firstName: "ROLAND",
                    middleInitial: "C",
                    relationship: "SON",
                    age: 23,
                    address: "CALOOCAN CITY",
                  },
                ]}
              />
            ),
          },
          {
            icon: HiOutlineDocumentCurrencyDollar,
            label: "Statement of Accounts",
            value: "statement-of-accounts",
            page: (
              <StatementOfAccount
                props={{
                  lpaNumber: planDetails.lpaNumber,
                  dueDate: new Date("2026-05-23"),
                  term: planDetails.term,
                  mode: planDetails.mode,
                  installmentNumber: 7,
                  installmentAmount: planDetails.installmentAmount,
                  totalAmountPayable: planDetails.totalAmountPayable,
                  totalPayments: planDetails.installmentAmount * 7,
                  balance:
                    planDetails.totalAmountPayable -
                    planDetails.installmentAmount * 7,
                  terminationValue: 600,
                  paymentRecords: [],
                }}
              />
            ),
          },
          {
            icon: MdHealthAndSafety,
            label: "Health Declaration",
            value: "health-declaration",
            page: <HealthDeclaration />,
          },
          {
            icon: LiaHandHoldingUsdSolid,
            label: "Loan",
            value: "loan",
            page: (
              <EmptyState
                title="No Record Found"
                description="Loan details displays here."
              />
            ),
          },
          {
            icon: GiMartyrMemorial,
            label: "Service",
            value: "service",
            page: (
              <EmptyState
                title="No Record Found"
                description="Service Information displays here."
              />
            ),
          },
          {
            icon: FiFileText,
            label: "ROP History",
            value: "rop-history",
            page: (
              <EmptyState
                title="No Record Found"
                description="ROP history displays here."
              />
            ),
          },
          {
            icon: LuUsersRound,
            label: "Transfer History",
            value: "transfer-history",
            page: (
              <EmptyState
                title="No Record Found"
                description="Transfer history displays here."
              />
            ),
          },
        ]}
      />

      <Box display={{ base: "block", md: "none" }}>
        <Separator />
        <Box p={4}>{actionButtons}</Box>
      </Box>
    </Box>
  );
}

export function ListOfPlans({
  plans,
  deletePlanFunction,
  profileContent,
  supportingContent,
}: {
  plans: PlanDetailType[];
  deletePlanFunction?: (lpaNumber: string) => void;
  profileContent?: ReactNode;
  supportingContent?: ReactNode;
}) {
  const isDesktop = useBreakpointValue({ base: false, xl: true }) ?? false;
  const [searchVal, setSearchVal] = useState("");
  const [planDetails, setPlanDetails] = useState<PlanDetailType | undefined>(
    plans[0],
  );
  const filteredPlans = useMemo(
    () =>
      plans.filter((plan) =>
        plan.lpaNumber.toLowerCase().includes(searchVal.toLowerCase()),
      ),
    [plans, searchVal],
  );

  useEffect(() => {
    if (!planDetails || !plans.includes(planDetails)) {
      setPlanDetails(plans[0]);
    }
  }, [planDetails, plans]);

  if (!planDetails) {
    return (
      <Box my={{ base: 4, md: 5 }}>
        <Card.Root title="Plans">
          <Card.MainContent>
            <EmptyState
              title="No Plans Found"
              description="This person does not have any plans."
            />
          </Card.MainContent>
        </Card.Root>
      </Box>
    );
  }

  const plansCard = (
    <Card.Root title="Plans">
      <Card.ButtonSection>
        <Small color="gray.500">{plans.length} records</Small>
      </Card.ButtonSection>
      <Card.MainContent>
        <InputGroup startElement={<LuSearch />}>
          <Input
            aria-label="Search plans by LPA number"
            placeholder="Search LPA Number"
            value={searchVal}
            onChange={(event) => setSearchVal(event.currentTarget.value)}
            h="40px"
            borderRadius={STANDARD_RADIUS.md}
          />
        </InputGroup>
        <Separator my={3} />
        <Flex direction="column" gap={2}>
          {filteredPlans.length === 0 ? (
            <EmptyState
              title="No Plans Found"
              description="No plans match your search criteria."
            />
          ) : (
            filteredPlans.map((plan) => (
              <LPANumberButton
                key={plan.lpaNumber}
                plan={plan}
                isSelected={planDetails.lpaNumber === plan.lpaNumber}
                onClick={() => setPlanDetails(plan)}
              />
            ))
          )}
        </Flex>
      </Card.MainContent>
    </Card.Root>
  );

  if (!isDesktop) {
    return (
      <Flex direction="column" gap={4} mt={{ base: 4, md: 5 }} pb={{ base: 20, md: 0 }}>
        {profileContent}
        {plansCard}
        <Box minW={0}>
          <Small
            color="gray.500"
            fontWeight="700"
            textTransform="uppercase"
            letterSpacing="0.04em"
            display="block"
            mb={2}
          >
            Selected Plan / {planDetails.lpaNumber}
          </Small>
          <SelectedPlanPanel
            planDetails={planDetails}
            deletePlanFunction={deletePlanFunction}
          />
        </Box>
        {supportingContent}
      </Flex>
    );
  }

  return (
    <Grid
      mt={{ base: 4, md: 5 }}
      templateColumns={{
        base: "1fr",
        xl: "minmax(320px, 0.86fr) minmax(0, 1.14fr)",
      }}
      gap={{ base: 4, md: 5 }}
      alignItems="start"
    >
      <GridItem minW={0}>
        <Flex direction="column" gap={{ base: 4, md: 5 }}>
          {profileContent}
          {plansCard}
          {supportingContent}
        </Flex>
      </GridItem>

      <GridItem minW={0}>
        <Box
          position={{ base: "static", xl: "sticky" }}
          top={{ xl: "24px" }}
          alignSelf="start"
        >
          <SelectedPlanPanel
            planDetails={planDetails}
            deletePlanFunction={deletePlanFunction}
          />
        </Box>
      </GridItem>
    </Grid>
  );
}
