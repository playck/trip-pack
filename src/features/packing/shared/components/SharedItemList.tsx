import { useState } from "react";
import { Box, Button, Flex, Text, useDisclosure } from "@chakra-ui/react";
import { Check, Plus } from "lucide-react";

import { colors } from "@/shared/constants/colors";
import { useMemberProfileMap } from "@/features/trip-members/hooks/useTripMembers";

import {
  useCheckSharedItem,
  useClaimSharedItem,
  useCreateSharedItems,
  useSharedItems,
} from "../hooks/useSharedItems";
import type { SharedItem } from "../services/api";
import SharedItemRow from "./SharedItemRow";
import SharedItemSheet from "./SharedItemSheet";

/** 한 명만 챙겨도 되는 짐. 비어 있을 때 눌러서 바로 넣는다 */
const SUGGESTIONS = [
  "멀티어댑터",
  "헤어드라이어",
  "상비약",
  "샴푸·린스",
  "셀카봉",
  "휴대용 와이파이",
];

interface SharedItemListProps {
  tripId: string;
  userId?: string;
  showUncheckedOnly?: boolean;
}

/** 공용 짐의 줄들. 챙길 사람이 없는 짐부터 보여준다. */
export default function SharedItemList({
  tripId,
  userId,
  showUncheckedOnly = false,
}: SharedItemListProps) {
  const { items, members, isError, isLoaded } = useSharedItems(tripId);
  const names = useMemberProfileMap(tripId);
  const create = useCreateSharedItems(tripId);
  const claim = useClaimSharedItem(tripId);
  const check = useCheckSharedItem(tripId);
  const sheet = useDisclosure();
  const [picked, setPicked] = useState<string[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);

  const nameOf = (id: string) => names.get(id) ?? "일행";
  const active = items.find((item) => item.id === activeId);
  const people = members
    .map(({ user_id }) => ({
      id: user_id,
      name: nameOf(user_id),
      isMe: user_id === userId,
    }))
    .sort((a, b) => Number(b.isMe) - Number(a.isMe));

  if (!isLoaded) {
    return (
      <Text py={4} fontSize="sm" color="gray.600">
        {isError
          ? "공용 짐을 불러오지 못했어요. 당겨서 새로고침해 주세요."
          : "공용 짐을 불러오고 있어요."}
      </Text>
    );
  }

  if (items.length === 0) {
    return (
      <Box py={4}>
        <Text fontSize="md" fontWeight="bold" color="gray.900">
          한 명만 챙겨도 되는 짐을 나눠 보세요
        </Text>
        <Text mt={1} fontSize="sm" color="gray.600">
          여기 넣은 짐은 일행 모두에게 보여요.
        </Text>
        <Flex wrap="wrap" gap={2} mt={4}>
          {SUGGESTIONS.map((name) => (
            <Button
              key={name}
              h="44px"
              px={4}
              borderRadius="xl"
              borderWidth="2px"
              borderColor={
                picked.includes(name) ? "var(--tp-pick-line)" : "transparent"
              }
              bg={picked.includes(name) ? "var(--tp-pick-bg)" : "gray.100"}
              color={picked.includes(name) ? "var(--tp-pick-fg)" : "gray.900"}
              fontWeight="semibold"
              aria-pressed={picked.includes(name)}
              disabled={create.isPending}
              onClick={() =>
                setPicked((prev) =>
                  prev.includes(name)
                    ? prev.filter((value) => value !== name)
                    : [...prev, name],
                )
              }
            >
              {picked.includes(name) ? <Check size={16} /> : <Plus size={16} />}
              {name}
            </Button>
          ))}
        </Flex>
        {picked.length > 0 && (
          <Button
            mt={4}
            w="full"
            size="lg"
            borderRadius="var(--tp-button-radius)"
            colorPalette={colors.primary.palette}
            loading={create.isPending}
            onClick={() =>
              create.mutate(
                picked.map((name) => ({ name })),
                { onSuccess: () => setPicked([]) },
              )
            }
          >
            {picked.length}개 추가
          </Button>
        )}
      </Box>
    );
  }

  const visible = items.filter((i) => !showUncheckedOnly || !i.is_checked);
  const groups: [string, SharedItem[]][] = [
    ["아직 챙길 사람이 없어요", visible.filter((i) => !i.assignee_id)],
    ["내가 챙겨요", visible.filter((i) => i.is_mine)],
    ["일행이 챙겨요", visible.filter((i) => i.assignee_id && !i.is_mine)],
  ];

  return (
    <>
      {visible.length === 0 && (
        <Text py={4} fontSize="sm" color="gray.600">
          모든 항목을 체크했습니다
        </Text>
      )}
      {groups.map(
        ([title, group]) =>
          group.length > 0 && (
            <Box key={title}>
              <Text pt={3} pb={1} fontSize="sm" fontWeight="bold" color="gray.700">
                {title} {group.length}
              </Text>
              {group.map((item) => (
                <SharedItemRow
                  key={item.id}
                  item={item}
                  assigneeName={item.assignee_id ? nameOf(item.assignee_id) : ""}
                  isClaiming={claim.isPending && claim.variables === item.id}
                  onToggle={() =>
                    check.mutate({ itemId: item.id, isChecked: !item.is_checked })
                  }
                  onClaim={() => claim.mutate(item.id)}
                  onOpen={() => {
                    setActiveId(item.id);
                    sheet.onOpen();
                  }}
                />
              ))}
            </Box>
          ),
      )}

      {active && (
        <SharedItemSheet
          isOpen={sheet.open}
          tripId={tripId}
          item={active}
          people={people}
          onClose={sheet.onClose}
        />
      )}
    </>
  );
}
