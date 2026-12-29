import { Box, HStack, Text } from "@chakra-ui/react";
import { ChevronUp, ChevronDown, EyeOff, Eye } from "lucide-react";
import { colors } from "@/shared/constants/colors";

interface MapCollapseButtonProps {
  isCollapsed: boolean;
  onToggle: () => void;
  hidePast?: boolean;
  onToggleHidePast?: () => void;
}

export default function MapCollapseButton({
  isCollapsed,
  onToggle,
  hidePast,
  onToggleHidePast,
}: MapCollapseButtonProps) {
  return (
    <Box position="relative" zIndex={20}>
      <Box display="flex" justifyContent="center" w="full" mt="2px">
        <HStack
          w="full"
          position="relative"
          zIndex={20}
          gap={0}
        >
          {/* 지도 숨기기 버튼 */}
          <Box
            as="button"
            flex={1}
            minH="40px"
            display="flex"
            alignItems="center"
            justifyContent="center"
            gap={1}
            cursor="pointer"
            _active={{ opacity: 0.6 }}
            onClick={onToggle}
          >
            <Text fontSize="sm" color="gray.600" fontWeight="medium">
              {isCollapsed ? "지도 보기" : "지도 숨기기"}
            </Text>
            {isCollapsed ? (
              <ChevronDown size={14} color={colors.neutral.hex[500]} />
            ) : (
              <ChevronUp size={14} color={colors.neutral.hex[500]} />
            )}
          </Box>

          {/* 지난 일정 숨기기 버튼 */}
          {onToggleHidePast && (
            <>
              <Box w="1px" h="12px" bg="gray.200" />
              <Box
                as="button"
                flex={1}
                minH="40px"
                display="flex"
                alignItems="center"
                justifyContent="center"
                gap={1}
                cursor="pointer"
                _active={{ opacity: 0.6 }}
                onClick={onToggleHidePast}
              >
                <Text fontSize="sm" color="gray.600" fontWeight="medium">
                  {hidePast ? "지난 일정 보기" : "지난 일정 숨기기"}
                </Text>
                {hidePast ? (
                  <Eye size={14} color={colors.neutral.hex[500]} />
                ) : (
                  <EyeOff size={14} color={colors.neutral.hex[500]} />
                )}
              </Box>
            </>
          )}
        </HStack>
      </Box>
    </Box>
  );
}
