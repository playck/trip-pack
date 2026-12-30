import { Box, Text, VStack } from "@chakra-ui/react";

import { PassportExpiryRow } from "@/features/passport";

import PackingStyleRow from "./PackingStyleRow";
import { cardSurface } from "@/shared/constants/surface";

/** 한 번 넣어두면 앞으로 만드는 여행에 알아서 쓰이는 값들. 조회 도구는 `TravelHelperSection`. */
export default function MyInfoSection() {
  return (
    <Box>
      <Text fontSize="sm" fontWeight="bold" color="gray.700" mb={2} px={1}>
        내 정보
      </Text>
      <VStack {...cardSurface} gap={0} px={4}>
        <PassportExpiryRow />
        <PackingStyleRow />
      </VStack>
    </Box>
  );
}
