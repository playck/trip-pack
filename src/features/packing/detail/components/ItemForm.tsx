import { useMemo } from "react";
import type { Ref } from "react";
import {
  VStack,
  HStack,
  Wrap,
  Input,
  Text,
  Box,
  Button,
  IconButton,
  Textarea,
} from "@chakra-ui/react";
import { X } from "lucide-react";
import SuggestionChips from "@/shared/components/SuggestionChips";
import { colors } from "@/shared/constants/colors";
import { suggestBaggageKeywords } from "@/shared/utils/baggageChecker";

import type { NewItem } from "../../type";

interface ItemFormProps {
  name: string;
  notes: string;
  onNameChange: (value: string) => void;
  onNotesChange: (value: string) => void;
  /** 저장 전에 담아 둔 짐 */
  pending: NewItem[];
  /** 입력한 짐을 담는다 */
  onStack: () => void;
  onUnstack: (name: string) => void;
  nameInputRef?: Ref<HTMLInputElement>;
}

export default function ItemForm({
  name,
  notes,
  onNameChange,
  onNotesChange,
  pending,
  onStack,
  onUnstack,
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
            <HStack gap={2} w="full">
              <Input
                ref={nameInputRef}
                enterKeyHint="next"
                placeholder="아이템 이름을 입력하세요"
                value={name}
                size="lg"
                borderRadius="xl"
                onChange={(e) => onNameChange(e.target.value)}
                onKeyDown={(e) => {
                  // 한글 조합을 끝내는 Enter 는 담기로 치지 않는다
                  if (e.key !== "Enter" || e.nativeEvent.isComposing) return;
                  e.preventDefault();
                  onStack();
                }}
              />
              <Button
                size="lg"
                variant="subtle"
                borderRadius="xl"
                flexShrink={0}
                colorPalette={colors.primary.palette}
                disabled={!name.trim()}
                onClick={onStack}
              >
                담기
              </Button>
            </HStack>
            {pending.length > 0 ? (
              <Wrap gap={2} w="full" maxH="30vh" overflowY="auto">
                {pending.map((item) => (
                  <HStack
                    key={item.name}
                    gap={0}
                    pl={3}
                    maxW="full"
                    borderRadius="full"
                    bg="gray.100"
                  >
                    <Text fontSize="sm" color="gray.800" truncate>
                      {item.name}
                      {item.notes && (
                        <Text as="span" color="gray.600">
                          {` · ${item.notes}`}
                        </Text>
                      )}
                    </Text>
                    <IconButton
                      aria-label={`${item.name} 빼기`}
                      variant="plain"
                      size="sm"
                      minW="36px"
                      color="gray.600"
                      onClick={() => onUnstack(item.name)}
                    >
                      <X size={16} />
                    </IconButton>
                  </HStack>
                ))}
              </Wrap>
            ) : (
              <Text fontSize="sm" color="gray.600" alignSelf="start">
                여러 개를 담아 한꺼번에 추가할 수 있어요.
              </Text>
            )}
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
