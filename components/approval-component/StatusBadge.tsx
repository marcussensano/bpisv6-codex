"use client";

import { Badge } from "@chakra-ui/react";
import { STANDARD_RADIUS } from "@/lib/theme/standard-design-tokens";
import { getDisplayStatusStyle } from "@/lib/theme/status-display-tokens";

export function StatusBadge({ status }: { status: string }) {
  const style = getDisplayStatusStyle(status);

  return (
    <Badge
      bg={style.bg}
      color={style.color}
      borderColor={style.borderColor}
      borderWidth={style.borderWidth}
      rounded={STANDARD_RADIUS.full}
      px="2"
      py="0.5"
      fontSize="xs"
      fontWeight={style.fontWeight}
      textTransform="capitalize"
    >
      {status}
    </Badge>
  );
}
