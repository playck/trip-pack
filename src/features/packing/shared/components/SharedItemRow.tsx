import { Box, Button, chakra, Flex, HStack, Text } from "@chakra-ui/react";
import { Check } from "lucide-react";

import ChecklistRow from "@/shared/components/checklist/ChecklistRow";
import { colors } from "@/shared/constants/colors";
import MemberAvatar from "@/features/trip-members/components/MemberAvatar";

import type { SharedItem } from "../services/api";

interface SharedItemRowProps {
  item: SharedItem;
  assigneeName: string;
  isClaiming: boolean;
  onToggle: () => void;
  onClaim: () => void;
  /** 챙길 사람을 고르는 시트를 연다 */
  onOpen: () => void;
}

/** 공용 짐 한 줄. 내가 맡은 짐은 체크하고, 나머지는 누가 챙기는지 보여준다. */
export default function SharedItemRow({
  item,
  assigneeName,
  isClaiming,
  onToggle,
  onClaim,
  onOpen,
}: SharedItemRowProps) {
  const { name, notes, assignee_id, is_checked, is_mine } = item;
  const note = notes && (
    <Text fontSize="sm" color="gray.600" lineHeight="1.4">
      {notes}
    </Text>
  );

  if (is_mine) {
    return (
      <ChecklistRow
        name={name}
        checked={is_checked}
        onToggle={onToggle}
        below={note}
      >
        <chakra.button
          type="button"
          aria-label={`${name}, 내가 챙겨요. 챙길 사람 바꾸기`}
          display="flex"
          alignItems="center"
          gap={1.5}
          minH="44px"
          pl={2}
          flexShrink={0}
          cursor="pointer"
          onClick={onOpen}
        >
          <MemberAvatar username={assigneeName} size={24} />
          <Text fontSize="sm" color="gray.600">
            나
          </Text>
        </chakra.button>
      </ChecklistRow>
    );
  }

  return (
    <Flex align="center" gap={2} minH="52px">
      <Flex
        as="button"
        aria-label={`${name}, 챙길 사람 정하기`}
        flex={1}
        minW={0}
        minH="52px"
        py={2}
        gap={3}
        align="center"
        textAlign="left"
        cursor="pointer"
        onClick={onOpen}
      >
        {assignee_id ? (
          <MemberAvatar username={assigneeName} size={24} />
        ) : (
          <Box
            boxSize="24px"
            flexShrink={0}
            borderRadius="full"
            borderWidth="2px"
            borderStyle="dashed"
            borderColor="gray.400"
          />
        )}
        <Box minW={0}>
          <Text
            fontSize="md"
            fontWeight="medium"
            color={is_checked ? "gray.500" : "gray.800"}
            lineHeight="1.35"
          >
            {name}
          </Text>
          {note}
          {assignee_id && (
            <Text fontSize="sm" color="gray.600">
              {assigneeName}님이 챙겨요
            </Text>
          )}
        </Box>
      </Flex>
      {!assignee_id ? (
        <Button
          h="44px"
          px={4}
          flexShrink={0}
          borderRadius="var(--tp-button-radius)"
          colorPalette={colors.primary.palette}
          variant="subtle"
          fontSize="sm"
          fontWeight="bold"
          aria-label={`${name}, 내가 챙길게요`}
          loading={isClaiming}
          onClick={onClaim}
        >
          내가 챙길게요
        </Button>
      ) : is_checked ? (
        <HStack gap={1} color="teal.700" flexShrink={0}>
          <Check size={16} strokeWidth={3} />
          <Text fontSize="sm" fontWeight="bold">
            챙겼어요
          </Text>
        </HStack>
      ) : (
        <Text fontSize="sm" color="gray.600" flexShrink={0}>
          아직
        </Text>
      )}
    </Flex>
  );
}
