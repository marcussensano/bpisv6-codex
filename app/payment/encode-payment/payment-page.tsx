"use client";

import { useState } from "react";

import { toast } from "sonner";
import { PaymentRecord } from "../data/payment.types";
import { Page } from "@/components/page/page";
import { FormStepper } from "@/components/form-stepper/form-stepper";
import { useMessageDialog } from "@/components/common/message-box/message-box-provider";
import { useRouter } from "next/navigation";

import { MdOutlinePayment } from "react-icons/md";
import { EncodePaymentPage } from "./encode-payment-page";
import { IoDocumentAttachOutline } from "react-icons/io5";

import PrepareDRS from "./prepare-drs";
import { Box, Flex } from "@chakra-ui/react";
import { BRAND_COLORS } from "@/lib/theme/brand-colors";
import {
  STANDARD_RADIUS,
  STANDARD_SHADOWS,
  STANDARD_SPACING,
  STANDARD_TYPOGRAPHY,
} from "@/lib/theme/standard-design-tokens";
import { Body } from "st-peter-ui";

const COMPACT_FONT_SIZES = {
  caption: "xs",
} as const;

function WorkflowBar({
  activeIndex,
  paymentsCount,
}: {
  activeIndex: number;
  paymentsCount: number;
}) {
  const steps = [
    "Find planholder",
    "Encode payment",
    "Review & add",
    "Prepare DRS",
  ];

  return (
    <Box
      bg={BRAND_COLORS.white}
      border="1px solid"
      borderColor={BRAND_COLORS.neutralBorder}
      borderRadius={STANDARD_RADIUS.lg}
      boxShadow={STANDARD_SHADOWS.level1}
      px={{ base: STANDARD_SPACING.xs, md: STANDARD_SPACING.sm }}
      py={STANDARD_SPACING.xs}
      mb={{ base: STANDARD_SPACING.sm, md: STANDARD_SPACING.md }}
    >
      <Flex
        direction={{ base: "column", xl: "row" }}
        gap={{ base: 2, xl: 4 }}
        align={{ base: "stretch", xl: "center" }}
        justify="space-between"
      >
        <Flex
          direction="row"
          gap={{ base: 2, md: 0 }}
          align={{ base: "stretch", md: "center" }}
          flex="1"
          minW={0}
          overflowX={{ base: "auto", md: "visible" }}
          pb={{ base: 1, md: 0 }}
        >
          {steps.map((label, index) => {
            const isCurrent = index === activeIndex;
            const isDone = index < activeIndex;

            return (
              <Flex
                key={label}
                align="center"
                flex={{
                  base: "0 0 auto",
                  md: index === steps.length - 1 ? "0 0 auto" : "1 1 0",
                }}
                minW={0}
              >
                <Flex
                  align="center"
                  gap={{ base: 2, md: 3 }}
                  minW={0}
                  px={{ base: 2, md: 0 }}
                  py={{ base: 1.5, md: 0 }}
                  borderWidth={{ base: "1px", md: "0" }}
                  borderColor={{ base: "gray.200", md: "transparent" }}
                  borderRadius={{ base: "9999px", md: "0" }}
                  bg={{
                    base: isCurrent ? "blue.50" : "transparent",
                    md: "transparent",
                  }}
                >
                  <Flex
                    boxSize={{ base: "28px", md: "34px" }}
                    borderRadius="full"
                    align="center"
                    justify="center"
                    bg={
                      isDone
                        ? BRAND_COLORS.primaryGreen
                        : isCurrent
                          ? "#2B6CB0"
                          : "gray.100"
                    }
                    color={
                      isDone || isCurrent ? BRAND_COLORS.white : "gray.600"
                    }
                    fontWeight="700"
                    fontSize={COMPACT_FONT_SIZES.caption}
                    flexShrink={0}
                  >
                    {index + 1}
                  </Flex>
                  <Body
                    color={isDone ? BRAND_COLORS.primaryGreen : "gray.800"}
                    fontWeight={isCurrent ? "700" : "500"}
                    fontSize={COMPACT_FONT_SIZES.caption}
                    whiteSpace={{ base: "nowrap", md: "normal" }}
                    wordBreak="break-word"
                    overflowWrap="anywhere"
                  >
                    {label}
                  </Body>
                </Flex>
                {index < steps.length - 1 && (
                  <Box
                    display={{ base: "none", md: "block" }}
                    flex="1"
                    h="1px"
                    mx={4}
                    bg={
                      index < activeIndex
                        ? BRAND_COLORS.primaryGreen
                        : "gray.200"
                    }
                  />
                )}
              </Flex>
            );
          })}
        </Flex>
      </Flex>
    </Box>
  );
}

export default function PaymentPage() {
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [stepIndex, setStepIndex] = useState(0);
  const [hasSelectedPlanholder, setHasSelectedPlanholder] = useState(false);

  const breadCrumbs = [{ label: "Home" }, { label: "Payment" }];

  const steps = [
    {
      title: "Encode Payment",
      icon: MdOutlinePayment,
      content: (
        <EncodePaymentPage
          payments={payments}
          setPayments={setPayments}
          onProceedToDrs={() => {
            if (payments.length === 0) {
              toast.error("Please add at least one payment before proceeding.");
              return;
            }
            setStepIndex(1);
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          onPlanholderSelectedChange={setHasSelectedPlanholder}
        />
      ),
      validateBeforeNext: () => {
        if (payments.length === 0) {
          toast.error("Please add at least one payment before proceeding.");
          return false;
        }
        return true;
      },
    },
    {
      title: "Prepare DRS",
      icon: IoDocumentAttachOutline,
      content: <PrepareDRS payments={payments} />,
    },
  ];
  const { messageBox } = useMessageDialog();
  const router = useRouter();
  const workflowIndex =
    stepIndex === 1
      ? 3
      : !hasSelectedPlanholder
        ? 0
        : payments.length === 0
          ? 1
          : 2;
  const handleConfirm = async () => {
    const confirmed = await messageBox({
      title: "CONFIRMATION",
      message: "Do you want to Save DRS?",
      confirmText: "Ok",
      variant: "confirmation",
    });

    if (confirmed) {
      const isSuccess = await messageBox({
        title: "SUCCESS",
        message: "DRS Successfully Saved.",
        confirmText: "Ok",
        variant: "success",
      });
      if (isSuccess) {
        router.push("/payment/view-drs");
        toast.success("DRS Successfully Saved.");
      }
    }
  };

  return (
    <Page
      breadcrumbItems={breadCrumbs}
      title={"Encode Payment"}
      description={
        "Encode payment records and prepare a digital remittance slip."
      }
    >
      <WorkflowBar
        activeIndex={workflowIndex}
        paymentsCount={payments.length}
      />
      <Box
        bg={BRAND_COLORS.white}
        border="1px solid"
        borderColor={BRAND_COLORS.neutralBorder}
        borderRadius={STANDARD_RADIUS.md}
        boxShadow={STANDARD_SHADOWS.level1}
        p={{ base: STANDARD_SPACING.xs, md: STANDARD_SPACING.sm }}
      >
        <FormStepper
          steps={steps}
          onSubmit={handleConfirm}
          stepIndex={stepIndex}
          onStepIndexChange={setStepIndex}
          showHeader={false}
          showFooter={stepIndex !== 0}
        />
      </Box>
    </Page>
  );
}
