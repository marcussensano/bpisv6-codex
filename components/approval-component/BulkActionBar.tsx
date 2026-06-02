"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, X, Loader2 } from "lucide-react";
import { Box, Button, HStack, Separator, Text } from "@chakra-ui/react";
import { ConfirmDialog } from "./ConfirmDialog";
import { BRAND_COLORS } from "@/lib/theme/brand-colors";
import {
  STANDARD_BUTTON_STYLES,
  STANDARD_CARD_ELEVATION_TOKENS,
  STANDARD_RADIUS,
} from "@/lib/theme/standard-design-tokens";

interface BulkActionBarProps {
  count: number;
  onBulkApprove: () => Promise<void>;
  onBulkReject: () => Promise<void>;
  onClear: () => void;
}

const MotionBox = motion.create(Box);

export function BulkActionBar({
  count,
  onBulkApprove,
  onBulkReject,
  onClear,
}: BulkActionBarProps) {
  const [loading, setLoading] = React.useState<"approve" | "reject" | null>(
    null,
  );
  const [confirmAction, setConfirmAction] = React.useState<
    "approve" | "reject" | null
  >(null);

  const handleConfirm = async () => {
    if (!confirmAction) return;

    setLoading(confirmAction);
    try {
      if (confirmAction === "approve") await onBulkApprove();
      else await onBulkReject();
    } finally {
      setLoading(null);
      setConfirmAction(null);
    }
  };

  return (
    <>
      <AnimatePresence>
        {count > 0 && (
          <MotionBox
            position="fixed"
            bottom="8"
            left="50%"
            transform="translateX(-50%)"
            zIndex="50"
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 20, opacity: 0 }}
            transition={{ duration: 0.2 }} // ✅ FIXED (removed invalid ease array)
            px={4}
            py={2}
            rounded={STANDARD_RADIUS.full}
            bg={BRAND_COLORS.darkGreen}
            color={BRAND_COLORS.white}
            boxShadow={STANDARD_CARD_ELEVATION_TOKENS.modalFloating.shadow}
          >
            <HStack gap={4}>
              <Text fontSize="sm" fontWeight="medium">
                {count} selected
              </Text>

              <Separator orientation="vertical" height="4" />

              {/* Approve */}
              <Button
                variant="subtle"
                colorPalette="green"
                {...STANDARD_BUTTON_STYLES.sm}
                onClick={() => setConfirmAction("approve")}
                disabled={loading !== null}
              >
                {loading === "approve" ? (
                  <Loader2 className="animate-spin" size={14} />
                ) : (
                  <Check size={14} />
                )}
                Approve
              </Button>

              {/* Deny */}
              <Button
                variant="subtle"
                colorPalette="red"
                {...STANDARD_BUTTON_STYLES.sm}
                onClick={() => setConfirmAction("reject")}
                disabled={loading !== null}
              >
                {loading === "reject" ? (
                  <Loader2 className="animate-spin" size={14} />
                ) : (
                  <X size={14} />
                )}
                Deny
              </Button>

              <Separator orientation="vertical" height="4" />

              {/* Clear */}
              <Button
                variant="ghost"
                color={BRAND_COLORS.white}
                {...STANDARD_BUTTON_STYLES.sm}
                onClick={onClear}
              >
                Clear
              </Button>
            </HStack>
          </MotionBox>
        )}
      </AnimatePresence>

      <ConfirmDialog
        open={confirmAction !== null}
        title={
          confirmAction === "approve"
            ? `Approve ${count} Requests`
            : `Deny ${count} Requests`
        }
        description={`Are you sure you want to ${confirmAction === "reject" ? "deny" : "approve"} ${count} selected request${count > 1 ? "s" : ""}?`}
        onConfirm={handleConfirm}
        onCancel={() => setConfirmAction(null)}
        loading={loading !== null}
        variant={confirmAction === "reject" ? "destructive" : "primary"}
      />
    </>
  );
}
