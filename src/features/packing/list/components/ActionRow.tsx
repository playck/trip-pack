import { Box, chakra, Text } from "@chakra-ui/react";
import { ChevronRight, type LucideIcon } from "lucide-react";

import CategoryThumb from "@/shared/components/CategoryThumb";

interface ActionRowProps {
  icon: LucideIcon;
  title: string;
  description: string;
  onClick: () => void;
}

/** 이름과 설명을 함께 보여주는 누르는 줄. */
export default function ActionRow({
  icon,
  title,
  description,
  onClick,
}: ActionRowProps) {
  return (
    <chakra.button
      type="button"
      w="full"
      display="flex"
      alignItems="center"
      gap={3}
      py={3}
      textAlign="left"
      cursor="pointer"
      onClick={onClick}
    >
      <CategoryThumb icon={icon} size={40} />
      <Box flex={1} minW={0}>
        <Text fontSize="md" fontWeight="bold" color="gray.900">
          {title}
        </Text>
        <Text fontSize="sm" color="gray.600">
          {description}
        </Text>
      </Box>
      <Box color="gray.500">
        <ChevronRight size={18} />
      </Box>
    </chakra.button>
  );
}
