"use client";

import * as React from "react";
import { Box, Text, VStack } from "@chakra-ui/react";

import DocumentUploader, {
  type UploadedFile,
} from "@/components/document-uploader/DragAndDrop";

export function SupportingDocumentsUpload() {
  const [files, setFiles] = React.useState<UploadedFile[]>([]);

  return (
    <VStack align="stretch" gap={3}>
      <Box>
        <Text fontSize="sm" color="fg.muted">
          Upload documents that help verify this approval request.
        </Text>
        <Text fontSize="xs" color="fg.muted" mt={1}>
          Accepted files: PDF, JPG, PNG, DOC, DOCX. Max 10MB each.
        </Text>
      </Box>

      <DocumentUploader
        accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
        maxSizeMB={10}
        maxFiles={10}
        previewInPortal={false}
        onFilesChange={setFiles}
      />

      {files.length > 0 ? (
        <Text fontSize="xs" color="fg.muted">
          {files.length} supporting document{files.length === 1 ? "" : "s"}{" "}
          selected for verification.
        </Text>
      ) : null}
    </VStack>
  );
}
