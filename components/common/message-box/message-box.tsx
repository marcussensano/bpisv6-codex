"use client";

import {
  Button,
  Dialog,
  Portal,
  Text,
  Flex,
  Box,
  Separator,
} from "@chakra-ui/react";

import {
  Info,
  AlertTriangle,
  CircleX,
  CheckCircle,
  HelpCircle,
} from "lucide-react";
import { BRAND_COLORS } from "@/lib/theme/brand-colors";
import {
  STANDARD_BUTTON_STYLES,
  STANDARD_CARD_ELEVATION_TOKENS,
  STANDARD_MESSAGE_TOKENS,
  STANDARD_RADIUS,
} from "@/lib/theme/standard-design-tokens";

type DialogVariant =
  | "information"
  | "error"
  | "warning"
  | "success"
  | "confirmation";

type MessageDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;

  title?: string;
  message?: string;

  onConfirm?: () => void;
  onCancel?: () => void;

  confirmText?: string;
  cancelText?: string;

  isLoading?: boolean;

  showCancel?: boolean;

  variant?: DialogVariant;
};

const variantStyles: Record<
  DialogVariant,
  {
    icon: React.ElementType;
  }
> = {
  information: { icon: Info },
  error: { icon: CircleX },
  warning: { icon: AlertTriangle },
  success: { icon: CheckCircle },
  confirmation: { icon: HelpCircle },
};

export default function MessageDialog({
  open,
  onOpenChange,
  title = "CONFIRMATION",
  message = "Do you want to proceed?",
  onConfirm,
  onCancel,
  confirmText = "Confirm",
  cancelText = "Cancel",
  isLoading = false,
  showCancel = true,
  variant = "confirmation",
}: MessageDialogProps) {
  const handleClose = () => onOpenChange(false);

  const styles = variantStyles[variant];
  const Icon = styles.icon;

  return (
    <Dialog.Root open={open} onOpenChange={(e) => onOpenChange(e.open)}>
      <Portal>
        <Dialog.Backdrop />

        <Dialog.Positioner>
          <Dialog.Content
            borderRadius={STANDARD_RADIUS.lg}
            overflow="hidden"
            bg={BRAND_COLORS.white}
            border="1px solid"
            borderColor="gray.300"
            minW={STANDARD_MESSAGE_TOKENS.modal.minWidth}
            maxW={STANDARD_MESSAGE_TOKENS.modal.maxWidth}
            boxShadow={STANDARD_CARD_ELEVATION_TOKENS.modalFloating.shadow}
          >
            {/* Header */}
            <Box
              px={4}
              py={3}
              display="flex"
              alignItems="center"
              gap={2}
            >
              <Icon size={24} />
              <Text
                fontSize="16px"
                fontWeight="700"
              >
                {title}
              </Text>
            </Box>

            <Separator borderColor="gray.300" />

            {/* Body */}
            <Box px={4} py={6}>
              <Text
                fontSize="14px"
                fontWeight={STANDARD_MESSAGE_TOKENS.description.fontWeight}
                color="gray.700"
              >
                {message}
              </Text>
            </Box>

            {/* Footer */}
            <Flex justify="flex-end" px={4} pb={4}>
              {/* 👇 Wrapper for symmetry */}
              <Flex gap={2}>
                {showCancel && variant === "confirmation" && (
                  <Button
                    variant="outline"
                    {...STANDARD_BUTTON_STYLES.sm}
                    whiteSpace="nowrap"
                    flexShrink={0}
                    onClick={() => {
                      onCancel?.();
                      handleClose();
                    }}
                  >
                    {cancelText}
                  </Button>
                )}

                <Button
                  // variant="outline"
                  {...STANDARD_BUTTON_STYLES.sm}
                  whiteSpace="nowrap"
                  flexShrink={0}
                  loading={isLoading}
                  onClick={() => {
                    onConfirm?.();
                    handleClose();
                  }}
                >
                  {confirmText}
                </Button>
              </Flex>
            </Flex>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  );
}
