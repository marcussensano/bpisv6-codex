"use client";

import * as React from "react";
import {
  Box,
  Button,
  createListCollection,
  Field,
  Flex,
  Grid,
  Text,
} from "@chakra-ui/react";
import { DocumentType } from "@/data/doc-management/documenttype";
import { Employee } from "@/data/doc-management/employeeSelector";
import { useMessageDialog } from "@/components/common/message-box/message-box-provider";
import { InputFloatingLabel, SelectFloatingLabel } from "st-peter-ui";
import { BRAND_COLORS } from "@/lib/theme/brand-colors";
import { FORM_LAYOUT } from "@/lib/theme/layout-tokens";
import { STANDARD_BUTTON_STYLES } from "@/lib/theme/standard-design-tokens";

export type AssignDocumentPayload = {
  selectedEmployee: Employee;
  docType: string;
  quantity: string;
  documentSeries: string;
};

type Props = {
  employee: Employee | null;
  onAssigned: (payload: AssignDocumentPayload) => void;
};
export default function AssignDocumentsForm({ employee, onAssigned }: Props) {
  const [docType, setDocType] = React.useState("");
  const [quantity, setQuantity] = React.useState("");
  const [documentSeries, setDocumentSeries] = React.useState("");
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const documentTypeCollection = createListCollection({
    items: DocumentType.items.map((type) => ({
      label: type.label,
      value: type.value,
      series: type.series,
    })),
  });

  const { messageBox } = useMessageDialog();
  const selectedDocumentType = React.useMemo(
    () => DocumentType.items.find((item) => item.value === docType),
    [docType],
  );

  const handleDocTypeChange = (value: string) => {
    setDocType(value);

    const selectedType = DocumentType.items.find(
      (item) => item.value === value,
    );

    // Temporary default series until backend/real series source is ready
    setDocumentSeries(selectedType?.series ?? "");

    if (!selectedType) {
      setQuantity("");
    }
  };

  const isDependentFieldsDisabled = !docType || isSubmitting;
  const quantityNumber = Number(quantity);
  const isFormValid =
    !!employee &&
    !!docType &&
    Number.isInteger(quantityNumber) &&
    quantityNumber > 0 &&
    /^\S+\s*-\s*\S+$/.test(documentSeries.trim());
  const disabledReason = !employee
    ? "Select an employee before assigning documents."
    : !docType
      ? "Select a document type to continue."
      : !quantity
        ? "Enter the quantity to assign."
        : !Number.isInteger(quantityNumber) || quantityNumber <= 0
          ? "Quantity must be a whole number greater than 0."
          : !documentSeries.trim()
            ? "Enter the document series range."
            : !/^\S+\s*-\s*\S+$/.test(documentSeries.trim())
              ? "Use the start-end document series format."
              : "";
  const isSubmitDisabled = !isFormValid || isSubmitting;

  const handleSubmit = async (event?: React.FormEvent) => {
    event?.preventDefault();

    if (!isFormValid || !employee) return;

    setIsSubmitting(true);

    const confirmed = await messageBox({
      title: "CONFIRMATION",
      message: `Assign ${quantity} ${selectedDocumentType?.label ?? docType} document(s) to ${employee.name}?`,
      confirmText: "Assign",
      variant: "confirmation",
    });

    if (!confirmed) {
      setIsSubmitting(false);
      return;
    }

    try {
      onAssigned({
        selectedEmployee: employee,
        docType: selectedDocumentType?.label ?? docType,
        quantity: String(quantityNumber),
        documentSeries: documentSeries.trim(),
      });

      setDocType("");
      setQuantity("");
      setDocumentSeries("");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Box as="form" onSubmit={handleSubmit}>
      <Grid
        templateColumns={{
          base: "1fr",
          md: "repeat(2, minmax(0, 1fr))",
          lg: "repeat(3, minmax(0, 1fr))",
        }}
        gap={{ base: 0, md: FORM_LAYOUT.fieldGap }}
        alignItems="center"
      >
        <Field.Root>
          <SelectFloatingLabel
            label="Document Type"
            collection={documentTypeCollection}
            value={[docType]}
            onValueChanged={(value) => {
              handleDocTypeChange(value[0] ?? "");
            }}
            disabled={isSubmitting}
          />
        </Field.Root>

        <Field.Root>
          <InputFloatingLabel
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            min={1}
            label="Quantity"
            value={quantity}
            disabled={isDependentFieldsDisabled}
            onChange={(e) => setQuantity(e.target.value.replace(/\D/g, ""))}
          />
        </Field.Root>

        <Field.Root>
          <InputFloatingLabel
            label="Document Series"
            placeholder={docType ? "00000001-00000050" : undefined}
            value={documentSeries}
            disabled={isDependentFieldsDisabled}
            onChange={(e) => setDocumentSeries(e.target.value)}
          />
        </Field.Root>
      </Grid>

      <Flex
        justify="space-between"
        align={{ base: "stretch", sm: "center" }}
        direction={{ base: "column", sm: "row" }}
        gap={3}
      >
        {isSubmitDisabled ? (
          <Text fontSize="xs" color="gray.500">
            {disabledReason}
          </Text>
        ) : (
          <Text fontSize="xs" color="gray.500">
            Review the details before assigning this document series.
          </Text>
        )}

        <Button
          type="submit"
          {...STANDARD_BUTTON_STYLES.md}
          bg={BRAND_COLORS.primaryGreen}
          color={BRAND_COLORS.white}
          _hover={{ bg: BRAND_COLORS.darkGreen }}
          _active={{ bg: BRAND_COLORS.darkGreen }}
          disabled={isSubmitDisabled}
          _disabled={{
            bg: BRAND_COLORS.softGreen,
            color: BRAND_COLORS.white,
            cursor: "not-allowed",
            opacity: 0.85,
          }}
          w={{ base: "full", sm: "auto" }}
        >
          {isSubmitting ? "Assigning..." : "Assign Documents"}
        </Button>
      </Flex>
    </Box>
  );
}
