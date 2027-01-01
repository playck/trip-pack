import { Button, Text, VStack } from "@chakra-ui/react";
import { Link } from "@tanstack/react-router";
import { MapPinOff } from "lucide-react";

import { colors } from "@/shared/constants/colors";

/** 없는 주소로 들어왔을 때 */
export default function NotFound() {
  return (
    <VStack justify="center" minH="70vh" gap={5} px={5} textAlign="center">
      <MapPinOff size={44} color="var(--chakra-colors-gray-500)" />
      <VStack gap={1}>
        <Text as="h1" fontSize="xl" fontWeight="bold" color="gray.800">
          페이지를 찾을 수 없어요
        </Text>
        <Text color="gray.600">주소가 바뀌었거나 없어진 페이지예요.</Text>
      </VStack>
      <Button
        asChild
        size="lg"
        px={8}
        colorPalette={colors.primary.palette}
        borderRadius="var(--tp-button-radius)"
      >
        <Link to="/">홈으로 가기</Link>
      </Button>
    </VStack>
  );
}
