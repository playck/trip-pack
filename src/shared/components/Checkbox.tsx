import { Box, HStack, Text } from "@chakra-ui/react";
import { CheckIcon } from "lucide-react";

import { colors } from "@/shared/constants/colors";

interface CheckboxProps {
  isChecked: boolean;
  onChange: () => void;
  label?: string;
  size?: "sm" | "md" | "lg";
  colorScheme?: string;
  disabled?: boolean;
  /** 혼자 놓이는 자리에서 누를 높이를 넓힐 때 */
  minH?: string;
}

const sizeMap = {
  sm: { w: "4", h: "4", iconSize: 10, fontSize: "xs" },
  md: { w: "5", h: "5", iconSize: 12, fontSize: "sm" },
  lg: { w: "6", h: "6", iconSize: 14, fontSize: "md" },
};

export default function Checkbox({
  isChecked,
  onChange,
  label,
  size = "md",
  colorScheme = colors.primary.palette,
  disabled = false,
  minH,
}: CheckboxProps) {
  const { w, h, iconSize, fontSize } = sizeMap[size];

  return (
    <HStack
      as="button"
      role="checkbox"
      aria-checked={isChecked}
      aria-disabled={disabled}
      aria-label={label || "체크박스"}
      tabIndex={disabled ? -1 : 0}
      p={1}
      minH={minH}
      gap={2}
      opacity={disabled ? 0.5 : 1}
      borderRadius="sm"
      transition="all 0.15s ease"
      cursor={disabled ? "not-allowed" : "pointer"}
      onClick={disabled ? undefined : onChange}
    >
      <Box
        w={w}
        h={h}
        display="flex"
        alignItems="center"
        justifyContent="center"
        borderWidth="2px"
        borderColor={isChecked ? `${colorScheme}.solid` : "gray.400"}
        borderRadius="var(--tp-check-radius-sm, 6px)"
        bg={isChecked ? `${colorScheme}.solid` : "white"}
        transition="all 0.15s ease"
        flexShrink={0}
      >
        {isChecked && (
          <CheckIcon
            size={iconSize}
            color="var(--tp-check-mark, white)"
            strokeWidth={3}
          />
        )}
      </Box>

      {label && (
        <Text
          as="span"
          flex={1}
          fontSize={fontSize}
          fontWeight="medium"
          color="gray.800"
          transition="color 0.15s ease"
          lineHeight="1.2"
          overflow="hidden"
          textOverflow="ellipsis"
          whiteSpace="nowrap"
        >
          {label}
        </Text>
      )}
    </HStack>
  );
}
