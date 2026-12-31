import { Box, Button, HStack, Input, VStack } from "@chakra-ui/react";
import { Search } from "lucide-react";
import ScrollRow from "@/shared/components/ScrollRow";
import { textColors } from "@/shared/constants/colors";

interface PostFilterBarProps {
  query: string;
  onQueryChange: (query: string) => void;
  countries: { code: string; name: string; count: number }[];
  selectedCountry: string | null;
  onSelectCountry: (code: string | null) => void;
}

export default function PostFilterBar({
  query,
  onQueryChange,
  countries,
  selectedCountry,
  onSelectCountry,
}: PostFilterBarProps) {
  const options: { code: string | null; label: string }[] = [
    { code: null, label: "전체" },
    ...countries.map(({ code, name, count }) => ({
      code,
      label: `${name} ${count}`,
    })),
  ];

  return (
    <VStack align="stretch" gap={2}>
      <Box position="relative">
        <Input
          type="search"
          aria-label="저장한 게시물 검색"
          placeholder="장소, 도시, 캡션 검색"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          pl={10}
          bg="var(--tp-field-bg, transparent)"
        />
        <Box
          position="absolute"
          left={3}
          top="50%"
          transform="translateY(-50%)"
          pointerEvents="none"
          color={textColors.subtle}
        >
          <Search size={18} />
        </Box>
      </Box>

      {/* 나라가 하나뿐이면 고를 것이 없다. */}
      {countries.length > 1 && (
        <ScrollRow selected={selectedCountry ?? "all"}>
          <HStack gap={2} w="max-content">
            {options.map(({ code, label }) => {
              const isSelected = code === selectedCountry;
              return (
                <Button
                  key={code ?? "all"}
                  size="sm"
                  px={3}
                  borderRadius="full"
                  variant={isSelected ? "solid" : "outline"}
                  colorPalette={isSelected ? "teal" : "gray"}
                  bg={isSelected ? undefined : "var(--tp-field-bg, transparent)"}
                  aria-pressed={isSelected}
                  onClick={() => onSelectCountry(code)}
                >
                  {label}
                </Button>
              );
            })}
          </HStack>
        </ScrollRow>
      )}
    </VStack>
  );
}
