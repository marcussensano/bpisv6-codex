"use client";

import * as React from "react";
import { Loader2 } from "lucide-react";
import { Button, Dialog, HStack, Portal, Text } from "@chakra-ui/react";
import { BRAND_COLORS } from "@/lib/theme/brand-colors";
import {
  STANDARD_BUTTON_STYLES,
  STANDARD_CARD_ELEVATION_TOKENS,
  STANDARD_MESSAGE_TOKENS,
  STANDARD_RADIUS,
} from "@/lib/theme/standard-design-tokens";

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  onConfirm: () => void;
  onCancel: () => void;
  loading?: boolean;
  variant?: "primary" | "destructive";
}

export function ConfirmDialog({
  open,
  title,
  description,
  onConfirm,
  onCancel,
  loading = false,
  variant = "primary",
}: ConfirmDialogProps) {
  return (
    <Dialog.Root
      open={open}
      onOpenChange={(details) => {
        if (!details.open && !loading) {
          onCancel();
        }
      }}
      placement="center"
      motionPreset="scale"
    >
      <Portal>
        <Dialog.Backdrop />
        <Dialog.Positioner>
          <Dialog.Content
            minW={STANDARD_MESSAGE_TOKENS.modal.minWidth}
            maxW={STANDARD_MESSAGE_TOKENS.modal.maxWidth}
            rounded={STANDARD_RADIUS.lg}
            boxShadow={STANDARD_CARD_ELEVATION_TOKENS.modalFloating.shadow}
          >
            <Dialog.Header>
              <Dialog.Title asChild>
                <Text fontWeight="700" fontSize="16px" color="fg">
                  {title}
                </Text>
              </Dialog.Title>
            </Dialog.Header>

            <Dialog.Body>
              <Text
                fontSize="14px"
                fontWeight={STANDARD_MESSAGE_TOKENS.description.fontWeight}
                color="fg.muted"
              >
                {description}
              </Text>
            </Dialog.Body>

            <Dialog.Footer>
              <HStack gap={3}>
                <Button
                  variant="outline"
                  {...STANDARD_BUTTON_STYLES.md}
                  onClick={onCancel}
                  disabled={loading}
                >
                  Cancel
                </Button>

                <Button
                  {...STANDARD_BUTTON_STYLES.md}
                  onClick={onConfirm}
                  disabled={loading}
                  bg={
                    variant === "destructive"
                      ? BRAND_COLORS.errorRed
                      : BRAND_COLORS.primaryGreen
                  }
                  borderColor={
                    variant === "destructive"
                      ? BRAND_COLORS.errorRed
                      : BRAND_COLORS.primaryGreen
                  }
                  color={BRAND_COLORS.white}
                  _hover={{
                    bg:
                      variant === "destructive"
                        ? BRAND_COLORS.destructiveRed
                        : BRAND_COLORS.darkGreen,
                    borderColor:
                      variant === "destructive"
                        ? BRAND_COLORS.destructiveRed
                        : BRAND_COLORS.darkGreen,
                  }}
                >
                  {loading ? (
                    <Loader2 className="animate-spin" size={16} />
                  ) : (
                    "Confirm"
                  )}
                </Button>
              </HStack>
            </Dialog.Footer>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  );
}
