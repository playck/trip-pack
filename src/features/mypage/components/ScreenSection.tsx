import { Box, Text, VStack } from "@chakra-ui/react";
import { useNavigate } from "@tanstack/react-router";
import { Palette } from "lucide-react";

import MenuItem from "./MenuItem";
import { cardSurface } from "@/shared/constants/surface";

export default function ScreenSection() {
  const navigate = useNavigate();

  return (
    <Box>
      <Text fontSize="sm" fontWeight="bold" color="gray.700" mb={2} px={1}>
        화면
      </Text>
      <VStack {...cardSurface} gap={0} px={4}>
        <MenuItem
          icon={Palette}
          label="화면 테마"
          onClick={() => navigate({ to: "/mypage/theme" })}
        />
      </VStack>
    </Box>
  );
}
