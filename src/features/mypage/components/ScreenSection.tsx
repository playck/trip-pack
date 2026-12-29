import { Box, Text, VStack } from "@chakra-ui/react";
import { useNavigate } from "@tanstack/react-router";
import { Palette } from "lucide-react";

import MenuItem from "./MenuItem";

export default function ScreenSection() {
  const navigate = useNavigate();

  return (
    <Box>
      <Text fontSize="sm" fontWeight="bold" color="gray.500" mb={2} px={1}>
        화면
      </Text>
      <VStack
        gap={0}
        bg="white"
        borderRadius="xl"
        px={4}
        borderWidth="1px"
        borderColor="gray.200"
      >
        <MenuItem
          icon={Palette}
          label="화면 테마"
          onClick={() => navigate({ to: "/mypage/theme" })}
        />
      </VStack>
    </Box>
  );
}
