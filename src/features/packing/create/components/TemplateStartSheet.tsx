import { useState } from "react";
import { Box, chakra, Text, VStack } from "@chakra-ui/react";
import { Check } from "lucide-react";
import { BottomSheet } from "@/shared/components";
import type { ChecklistTemplateWithCategories } from "@/features/packing/type";

interface TemplateStartSheetProps {
  isOpen: boolean;
  onClose: () => void;
  templates: ChecklistTemplateWithCategories[];
  onSelect: (template: ChecklistTemplateWithCategories) => void;
}

export default function TemplateStartSheet({
  isOpen,
  onClose,
  templates,
  onSelect,
}: TemplateStartSheetProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const handleClose = () => {
    setSelectedId(null);
    onClose();
  };

  const handleConfirm = () => {
    const selected = templates.find((template) => template.id === selectedId);
    if (selected) onSelect(selected);
  };

  return (
    <BottomSheet
      isOpen={isOpen}
      onClose={handleClose}
      title="내 체크리스트로 시작"
      size="max"
      secondaryButton={{ text: "닫기", onClick: handleClose }}
      primaryButton={{
        text: "이 체크리스트로 시작",
        onClick: handleConfirm,
        disabled: !selectedId,
      }}
    >
      <VStack
        gap={2}
        align="stretch"
        pt={2}
        px={4}
        maxH="600px"
        overflowY="auto"
      >
        {templates.map((template) => {
          const isSelected = template.id === selectedId;
          return (
            <chakra.button
              key={template.id}
              type="button"
              display="flex"
              alignItems="center"
              gap={3}
              w="full"
              minH="64px"
              px={4}
              py={3.5}
              textAlign="left"
              borderRadius="16px"
              bg={isSelected ? "var(--tp-pick-bg)" : "gray.50"}
              color={isSelected ? "var(--tp-pick-fg)" : "gray.900"}
              boxShadow={
                isSelected ? "inset 0 0 0 2px var(--tp-pick-line)" : undefined
              }
              cursor="pointer"
              aria-pressed={isSelected}
              onClick={() => setSelectedId(template.id)}
            >
              <Box flex={1} minW={0}>
                <Text fontWeight="bold" fontSize="md" lineHeight="1.3">
                  {template.title}
                </Text>
                {template.description && (
                  <Text
                    mt={0.5}
                    color={isSelected ? "inherit" : "gray.600"}
                    fontSize="sm"
                    lineClamp={2}
                  >
                    {template.description}
                  </Text>
                )}
              </Box>
              {isSelected && <Check size={20} />}
            </chakra.button>
          );
        })}
      </VStack>
    </BottomSheet>
  );
}
