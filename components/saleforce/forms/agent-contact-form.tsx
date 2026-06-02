import SectionTitle from "@/components/texts/SectionTitle";
import { FORM_LAYOUT } from "@/lib/theme/layout-tokens";
import { Grid, Box } from "@chakra-ui/react";
import { InputFloatingLabel } from "st-peter-ui";

interface AgentContactFormProps {
  email: string;
  mobileNumber: string;
  landlineNumber: string;
}

const AgentContactForm = (props: AgentContactFormProps) => {
  const { email, mobileNumber, landlineNumber } = props;
  return (
    <Box>
      <Box my={2}>
        <SectionTitle>Contact</SectionTitle>
      </Box>
      <Grid
        templateColumns={{
          base: "1fr",
          md: "repeat(2, minmax(0, 1fr))",
        }}
        columnGap={4}
        rowGap={1}
        alignItems="start"
      >
        <InputFloatingLabel label="Email" value={email} />
        <InputFloatingLabel label="Mobile Number" value={mobileNumber} />
        <InputFloatingLabel label="Landline Number" value={landlineNumber} />
      </Grid>
    </Box>
  );
};

export default AgentContactForm;
