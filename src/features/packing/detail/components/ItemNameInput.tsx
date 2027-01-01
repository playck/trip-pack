import { useMemo, useState } from "react";
import type { Ref } from "react";
import { Box, Button, Input } from "@chakra-ui/react";

import { suggestItemNames } from "../utils/suggestItemNames";

interface ItemNameInputProps {
  value: string;
  /** 추천에서 뺄, 이미 있는 이름 */
  existingNames: string[];
  onChange: (value: string) => void;
  onEnter: () => void;
  inputRef?: Ref<HTMLInputElement>;
}

/** 입력하는 동안 관련 아이템 이름을 아래에 보여 주는 이름 칸. */
export default function ItemNameInput({
  value,
  existingNames,
  onChange,
  onEnter,
  inputRef,
}: ItemNameInputProps) {
  const [isOpen, setIsOpen] = useState(false);
  const suggestions = useMemo(
    () => (isOpen ? suggestItemNames(value, existingNames) : []),
    [isOpen, value, existingNames],
  );

  return (
    <Box
      position="relative"
      flex={1}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setIsOpen(false);
      }}
    >
      <Input
        ref={inputRef}
        enterKeyHint="next"
        autoComplete="off"
        placeholder="아이템 이름을 입력하세요"
        value={value}
        size="lg"
        borderRadius="xl"
        onChange={(e) => {
          onChange(e.target.value);
          setIsOpen(true);
        }}
        onKeyDown={(e) => {
          // 한글 조합을 끝내는 Enter 는 담기로 치지 않는다
          if (e.key !== "Enter" || e.nativeEvent.isComposing) return;
          e.preventDefault();
          setIsOpen(false);
          onEnter();
        }}
      />
      {suggestions.length > 0 && (
        <Box
          role="group"
          aria-label="관련 아이템"
          position="absolute"
          top="calc(100% + 4px)"
          left={0}
          right={0}
          zIndex={1}
          py={1}
          bg="white"
          borderWidth="1px"
          borderColor="gray.200"
          borderRadius="xl"
          boxShadow="md"
        >
          {suggestions.map((name) => (
            <Button
              key={name}
              variant="ghost"
              w="full"
              h="44px"
              px={4}
              justifyContent="flex-start"
              fontWeight="normal"
              color="gray.800"
              // 누르는 동안 이름 칸이 포커스를 잃어 키보드가 내려가지 않게 한다
              onPointerDown={(e) => e.preventDefault()}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                onChange(name);
                setIsOpen(false);
              }}
            >
              {name}
            </Button>
          ))}
        </Box>
      )}
    </Box>
  );
}
