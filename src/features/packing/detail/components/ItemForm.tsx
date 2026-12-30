import { useMemo } from "react";
import type { Ref } from "react";
import { VStack, Input, Text, Box, Textarea } from "@chakra-ui/react";
import SuggestionChips from "@/shared/components/SuggestionChips";
import { suggestBaggageKeywords } from "@/shared/utils/baggageChecker";

interface ItemFormProps {
  name: string;
  notes: string;
  onNameChange: (value: string) => void;
  onNotesChange: (value: string) => void;
  /** 이름 칸에서 Enter. 키보드를 내리지 않고 이어서 추가한다 */
  onSubmit: () => void;
  nameInputRef?: Ref<HTMLInputElement>;
}

export default function ItemForm({
  name,
  notes,
  onNameChange,
  onNotesChange,
  onSubmit,
  nameInputRef,
}: ItemFormProps) {
  // 수하물 규정 키워드로 이름을 유도 → 저장 후 기내반입 태그 매칭률 상승
  const suggestions = useMemo(() => suggestBaggageKeywords(name), [name]);

  return (
    <VStack gap={0} w="full" h="full" maxH="80vh">
      <Box flex={1} overflowY="auto" w="full" px={4}>
        <VStack gap={6} w="full">
          {/* 아이템명 입력 */}
          <VStack gap={2} w="full">
            <Text fontSize="md" fontWeight="medium" alignSelf="start">
              아이템명
            </Text>
            <Input
              ref={nameInputRef}
              enterKeyHint="next"
              placeholder="아이템 이름을 입력하세요"
              value={name}
              size="lg"
              borderRadius="xl"
              onChange={(e) => onNameChange(e.target.value)}
              onKeyDown={(e) => {
                // 한글 조합을 끝내는 Enter 는 추가로 치지 않는다
                if (e.key !== "Enter" || e.nativeEvent.isComposing) return;
                e.preventDefault();
                onSubmit();
              }}
            />
            <SuggestionChips items={suggestions} onSelect={onNameChange} />
          </VStack>

          {/* 메모 입력 */}
          <VStack gap={2} w="full">
            <Text fontSize="md" fontWeight="medium" alignSelf="start">
              메모 (선택사항)
            </Text>
            <Textarea
              rows={3}
              placeholder="추가 메모를 입력하세요"
              value={notes}
              size="lg"
              borderRadius="xl"
              onChange={(e) => onNotesChange(e.target.value)}
            />
          </VStack>
        </VStack>
      </Box>
    </VStack>
  );
}
