import { Box, Flex, HStack, Text, VStack } from "@chakra-ui/react";
import { ArrowRight } from "lucide-react";
import { colors } from "@/shared/constants/colors";
import type { Settlement } from "../utils/settlement";

interface SettlementTransferCardProps {
  settlement: Settlement;
  nameOf: (userId: string) => string;
}

/** 누가 누구에게 얼마를 보내면 되는지. 실제로 보낼 돈이라 항상 원화로 보여준다. */
export default function SettlementTransferCard({
  settlement: { transfers, paidByMember, excludedAmount },
  nameOf,
}: SettlementTransferCardProps) {
  return (
    <Box
      as="section"
      aria-label="보낼 돈"
      bg="white"
      border="1px solid"
      borderColor="gray.200"
      borderRadius="xl"
      p={4}
    >
      <Text as="h2" fontSize="md" fontWeight="bold" color="gray.900">
        보낼 돈
      </Text>

      {transfers.length === 0 ? (
        <Text fontSize="sm" color="gray.600" mt={2}>
          서로 보낼 돈이 없어요
        </Text>
      ) : (
        <VStack as="ul" align="stretch" gap={3} mt={3} listStyleType="none">
          {transfers.map(({ from, to, amount }) => (
            <Flex
              as="li"
              key={`${from}-${to}`}
              justify="space-between"
              align="center"
              gap={3}
            >
              <HStack gap={2} minW={0} color="gray.800">
                <Text fontSize="md" lineClamp={1}>
                  {nameOf(from)}
                </Text>
                <Box flexShrink={0} color="gray.500">
                  <ArrowRight size={16} aria-label="→" />
                </Box>
                <Text fontSize="md" lineClamp={1}>
                  {nameOf(to)}
                </Text>
              </HStack>
              <Text
                fontSize="md"
                fontWeight="bold"
                color={colors.primary.fg}
                flexShrink={0}
              >
                {amount.toLocaleString()}원
              </Text>
            </Flex>
          ))}
        </VStack>
      )}

      <VStack
        align="stretch"
        gap={1}
        mt={4}
        pt={3}
        borderTop="1px dashed"
        borderColor="gray.200"
      >
        {[...paidByMember].map(([id, paid]) => (
          <Flex key={id} justify="space-between" gap={3}>
            <Text fontSize="sm" color="gray.600" lineClamp={1}>
              {nameOf(id)}
            </Text>
            <Text fontSize="sm" color="gray.600" flexShrink={0}>
              낸 돈 {paid.toLocaleString()}원
            </Text>
          </Flex>
        ))}
      </VStack>

      <Text fontSize="xs" color="gray.500" mt={3}>
        경비를 적은 사람이 낸 것으로 계산해요.
        {excludedAmount > 0 &&
          ` 지금 일행이 아닌 사람이 적은 ${excludedAmount.toLocaleString()}원은 뺐어요.`}
      </Text>
    </Box>
  );
}
