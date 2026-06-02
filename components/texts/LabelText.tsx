import { Grid } from "@chakra-ui/react";
import { Body } from "st-peter-ui";
import type * as React from "react";

type BodyProps = React.ComponentProps<typeof Body>;
type GridProps = React.ComponentProps<typeof Grid>;

export interface LabelTextProps {
  label: string;
  value?: string | null;
  labelFontSize?: BodyProps["fontSize"];
  valueFontSize?: BodyProps["fontSize"];
  valueFontWeight?: BodyProps["fontWeight"];
  templateColumns?: GridProps["templateColumns"];
}

export const LabelText = ({
  label,
  value,
  labelFontSize = "xs",
  valueFontSize = "xs",
  valueFontWeight = "semibold",
  templateColumns = {
    base: "minmax(100px, max-content) minmax(0, 1fr)",
    md: "140px minmax(0, 1fr)",
  },
}: LabelTextProps) => {
  const displayValue = value || "—";

  return (
    <Grid
      templateColumns={templateColumns}
      columnGap={{
        base: 1,
        md: 2,
      }}
      alignItems="center"
      minW={0}
      w="full"
    >
      <Body color="gray.600" whiteSpace="nowrap" fontSize={labelFontSize}>
        {label}
      </Body>

      <Body
        fontSize={valueFontSize}
        fontWeight={valueFontWeight}
        textAlign={{
          base: "right",
          md: "left",
        }}
        overflow="hidden"
        textOverflow="ellipsis"
        whiteSpace="nowrap"
        minW={0}
        title={displayValue}
      >
        {displayValue}
      </Body>
    </Grid>
  );
};

export default LabelText;
