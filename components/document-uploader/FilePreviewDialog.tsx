"use client";

import React, { useEffect, useMemo } from "react";
import {
  Badge,
  Box,
  Button,
  CloseButton,
  HStack,
  Icon,
  Portal,
  SimpleGrid,
  Text,
  VStack,
} from "@chakra-ui/react";
import {
  Download,
  File,
  FileSpreadsheet,
  FileText,
  Image as ImageIcon,
} from "lucide-react";
import { format } from "date-fns/format";

import type { UploadedFile } from "./DragAndDrop";
import {
  STANDARD_BUTTON_STYLES,
  STANDARD_CARD_ELEVATION_TOKENS,
  STANDARD_RADIUS,
} from "@/lib/theme/standard-design-tokens";

const formatFileSize = (bytes: number) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const getCategory = (name: string) => {
  const ext = name.split(".").pop()?.toLowerCase() ?? "";

  if (["pdf"].includes(ext)) return "PDF";
  if (["doc", "docx", "txt"].includes(ext)) return "Document";
  if (["xls", "xlsx", "csv"].includes(ext)) return "Spreadsheet";
  if (["png", "jpg", "jpeg", "gif", "webp", "svg"].includes(ext)) {
    return "Image";
  }

  return "Other";
};

const getCategoryIcon = (category: string) => {
  switch (category) {
    case "PDF":
    case "Document":
      return FileText;
    case "Spreadsheet":
      return FileSpreadsheet;
    case "Image":
      return ImageIcon;
    default:
      return File;
  }
};

const categoryStyles: Record<
  string,
  {
    badgeBg: string;
    badgeColor: string;
    iconBg: string;
    iconColor: string;
  }
> = {
  PDF: {
    badgeBg: "red.50",
    badgeColor: "red.600",
    iconBg: "red.50",
    iconColor: "red.600",
  },
  Document: {
    badgeBg: "blue.50",
    badgeColor: "blue.600",
    iconBg: "blue.50",
    iconColor: "blue.600",
  },
  Spreadsheet: {
    badgeBg: "green.50",
    badgeColor: "green.600",
    iconBg: "green.50",
    iconColor: "green.600",
  },
  Image: {
    badgeBg: "purple.50",
    badgeColor: "purple.600",
    iconBg: "purple.50",
    iconColor: "purple.600",
  },
  Other: {
    badgeBg: "gray.100",
    badgeColor: "gray.600",
    iconBg: "gray.100",
    iconColor: "gray.600",
  },
};

interface FilePreviewDialogProps {
  file: UploadedFile | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  inPortal?: boolean;
}

const FilePreviewDialog: React.FC<FilePreviewDialogProps> = ({
  file,
  open,
  onOpenChange,
  inPortal = true,
}) => {
  const cat = file ? getCategory(file.file.name) : "Other";

  const previewUrl = useMemo(() => {
    if (!file || !file.file.size) return null;
    if (cat !== "Image" && cat !== "PDF") return null;

    try {
      return URL.createObjectURL(file.file);
    } catch {
      return null;
    }
  }, [cat, file]);

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onOpenChange(false);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onOpenChange, open]);

  if (!file || !open) return null;

  const IconComponent = getCategoryIcon(cat);
  const ext = file.file.name.split(".").pop()?.toUpperCase() ?? "FILE";
  const style = categoryStyles[cat] ?? categoryStyles.Other;
  const hasBrowserPreview = Boolean(
    previewUrl && (cat === "Image" || cat === "PDF"),
  );

  const handleDownload = () => {
    if (!file.file.size) return;

    try {
      const url = URL.createObjectURL(file.file);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = file.file.name;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
    } catch {
      // File data is not available.
    }
  };

  const previewContent = (
    <>
      <Box
        position="fixed"
        inset={0}
        zIndex={2200}
        bg="blackAlpha.600"
        display="flex"
        alignItems="center"
        justifyContent="center"
        p={{ base: 3, md: 6 }}
        onClick={(event) => {
          event.stopPropagation();
          onOpenChange(false);
        }}
      >
        <Box
          role="dialog"
          aria-modal="true"
          aria-label={`Preview ${file.file.name}`}
          w="full"
          maxW="760px"
          maxH="90vh"
          overflow="hidden"
          bg="bg"
          borderRadius={STANDARD_RADIUS.lg}
          boxShadow={STANDARD_CARD_ELEVATION_TOKENS.modalFloating.shadow}
          borderWidth="1px"
          borderColor="border.muted"
          onClick={(event) => {
            event.stopPropagation();
          }}
        >
          <HStack
            justify="space-between"
            gap={3}
            px={{ base: 4, md: 5 }}
            py={4}
            borderBottomWidth="1px"
            borderColor="border.muted"
          >
            <HStack gap={2} minW={0}>
              <Box color={style.iconColor} flexShrink={0}>
                <Icon as={IconComponent} boxSize={5} />
              </Box>
              <Text fontSize="md" fontWeight="semibold" truncate>
                {file.file.name}
              </Text>
            </HStack>

            <CloseButton size="sm" onClick={() => onOpenChange(false)} />
          </HStack>

          <Box overflowY="auto" maxH="calc(90vh - 73px)" p={{ base: 4, md: 5 }}>
            <VStack align="stretch" gap={4}>
              <Box
                rounded={STANDARD_RADIUS.md}
                borderWidth="1px"
                borderColor="border"
                bg="bg.muted"
                overflow="hidden"
              >
                {hasBrowserPreview && cat === "Image" ? (
                  <Box bg="bg.subtle" display="flex" justifyContent="center">
                    <img
                      src={previewUrl ?? ""}
                      alt={file.file.name}
                      style={{
                        width: "100%",
                        maxHeight: "18rem",
                        objectFit: "contain",
                        display: "block",
                      }}
                    />
                  </Box>
                ) : hasBrowserPreview && cat === "PDF" ? (
                  <Box bg="bg.subtle" h={{ base: "360px", md: "520px" }}>
                    <iframe
                      src={previewUrl ?? ""}
                      title={file.file.name}
                      style={{
                        width: "100%",
                        height: "100%",
                        border: 0,
                        display: "block",
                      }}
                    />
                  </Box>
                ) : (
                  <VStack py={16} gap={3}>
                    <Box
                      rounded={STANDARD_RADIUS.lg}
                      p={4}
                      bg={style.iconBg}
                      color={style.iconColor}
                    >
                      <Icon as={IconComponent} boxSize={10} />
                    </Box>
                    <Text fontSize="sm" fontWeight="medium" color="fg.muted">
                      .{ext} file
                    </Text>
                    <Text fontSize="xs" color="fg.muted">
                      Preview not available
                    </Text>
                  </VStack>
                )}
              </Box>

              <SimpleGrid columns={{ base: 1, sm: 2 }} gap={3}>
                <Box
                  rounded={STANDARD_RADIUS.md}
                  borderWidth="1px"
                  borderColor="border"
                  bg="bg.panel"
                  p={3}
                >
                  <Text fontSize="xs" color="fg.muted" mb={1}>
                    Category
                  </Text>
                  <Badge
                    variant="subtle"
                    bg={style.badgeBg}
                    color={style.badgeColor}
                    borderRadius={STANDARD_RADIUS.md}
                    px={2}
                    py={1}
                  >
                    {cat}
                  </Badge>
                </Box>

                <Box
                  rounded={STANDARD_RADIUS.md}
                  borderWidth="1px"
                  borderColor="border"
                  bg="bg.panel"
                  p={3}
                >
                  <Text fontSize="xs" color="fg.muted" mb={1}>
                    Size
                  </Text>
                  <Text fontSize="sm" fontWeight="medium" color="fg">
                    {formatFileSize(file.file.size)}
                  </Text>
                </Box>

                <Box
                  rounded={STANDARD_RADIUS.md}
                  borderWidth="1px"
                  borderColor="border"
                  bg="bg.panel"
                  p={3}
                >
                  <Text fontSize="xs" color="fg.muted" mb={1}>
                    Uploaded
                  </Text>
                  <Text fontSize="xs" fontWeight="medium" color="fg">
                    {format(file.uploadedAt, "MMM d, yyyy h:mm a")}
                  </Text>
                </Box>

                <Box
                  rounded={STANDARD_RADIUS.md}
                  borderWidth="1px"
                  borderColor="border"
                  bg="bg.panel"
                  p={3}
                >
                  <Text fontSize="xs" color="fg.muted" mb={1}>
                    Modified
                  </Text>
                  <Text fontSize="xs" fontWeight="medium" color="fg">
                    {file.file.lastModified
                      ? format(new Date(file.file.lastModified), "MMM d, yyyy")
                      : "-"}
                  </Text>
                </Box>
              </SimpleGrid>

              {file.file.size > 0 && (
                <Button
                  w="full"
                  {...STANDARD_BUTTON_STYLES.md}
                  onClick={handleDownload}
                >
                  <Download size={16} />
                  <Text ml={2}>Download</Text>
                </Button>
              )}
            </VStack>
          </Box>
        </Box>
      </Box>
    </>
  );

  return inPortal ? <Portal>{previewContent}</Portal> : previewContent;
};

export default FilePreviewDialog;
