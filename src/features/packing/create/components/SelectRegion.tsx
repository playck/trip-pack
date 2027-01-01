import { useDeferredValue, useMemo, useState } from "react";
import {
  Box,
  chakra,
  Flex,
  Grid,
  IconButton,
  Input,
  Text,
} from "@chakra-ui/react";
import { useAtomValue } from "jotai";
import { Check, Search, X } from "lucide-react";

import { popularRegions } from "@/shared/data/popularRegions";
import type { Region } from "@/shared/data/regions";
import { useAppTheme } from "@/shared/hooks/useAppTheme";

import { searchRegions } from "../hooks/useSearchRegions";
import { packingCreateAtom } from "../store/packingCreateAtom";

interface SelectRegionProps {
  /** 하나만 고르는 질문이라 누르면 바로 다음으로 간다 */
  onSelect: (region: Region) => void;
}

export default function SelectRegion({ onSelect }: SelectRegionProps) {
  const { plain } = useAppTheme();
  const selectedId = useAtomValue(packingCreateAtom).region?.id;
  const [text, setText] = useState("");
  const query = useDeferredValue(text.trim());
  const results = useMemo(() => (query ? searchRegions(query) : []), [query]);

  return (
    <Box>
      <Flex
        align="center"
        h="56px"
        pl={4}
        pr={1.5}
        gap={2.5}
        borderRadius={
          plain === "mono" ? "full" : "min(var(--tp-card-radius), 20px)"
        }
        bg="var(--tp-card-bg)"
        boxShadow="inset 0 0 0 1px var(--tp-card-line)"
        _focusWithin={{ boxShadow: "inset 0 0 0 2px var(--tp-pick-line)" }}
      >
        <Box color="gray.600" flexShrink={0}>
          <Search size={21} />
        </Box>
        <Input
          type="search"
          unstyled
          flex={1}
          minW={0}
          h="full"
          fontSize="16px"
          outline="none"
          bg="transparent"
          css={{ "&::-webkit-search-cancel-button": { display: "none" } }}
          placeholder="도시나 나라 이름"
          aria-label="여행지 찾기"
          enterKeyHint="search"
          autoComplete="off"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            // 한글을 조합하는 중의 Enter 는 글자를 끝내는 키다
            if (e.key !== "Enter" || e.nativeEvent.isComposing) return;
            const first = searchRegions(text.trim())[0];
            if (first) onSelect(first);
          }}
        />
        {text && (
          <IconButton
            variant="ghost"
            boxSize="44px"
            color="gray.600"
            aria-label="지우기"
            onClick={() => setText("")}
          >
            <X size={20} />
          </IconButton>
        )}
      </Flex>

      {query ? (
        <Box
          mt={3}
          borderRadius="var(--tp-card-radius)"
          bg="var(--tp-card-bg)"
          boxShadow="inset 0 0 0 1px var(--tp-card-line)"
          overflow="hidden"
        >
          {results.map((region) => (
            <chakra.button
              key={region.id}
              type="button"
              display="flex"
              alignItems="center"
              gap={3}
              w="full"
              minH="64px"
              px={4}
              py={2}
              textAlign="left"
              cursor="pointer"
              _active={{ bg: "blackAlpha.50" }}
              onClick={() => onSelect(region)}
            >
              <Text fontSize="26px" lineHeight="1" aria-hidden="true">
                {region.flag}
              </Text>
              <Box flex={1} minW={0}>
                <Text fontSize="16px" fontWeight="bold" color="gray.900">
                  {region.name}
                </Text>
                <Text fontSize="13px" color="gray.600" truncate>
                  {[region.country, region.englishName]
                    .filter(Boolean)
                    .join(" · ")}
                </Text>
              </Box>
              {region.id === selectedId && <Check size={20} />}
            </chakra.button>
          ))}
          {results.length === 0 && (
            <Box px={5} py={8} textAlign="center" role="status">
              <Text fontWeight="bold" color="gray.900">
                ‘{query}’을(를) 찾지 못했어요
              </Text>
              <Text mt={1} fontSize="sm" color="gray.600">
                나라 이름으로 찾아보세요
              </Text>
            </Box>
          )}
        </Box>
      ) : (
        <>
          <Text
            as="h2"
            mt={plain === "mono" ? 7 : 5}
            mb={plain === "mono" ? 1 : 2.5}
            fontSize="sm"
            fontWeight="semibold"
            color="gray.600"
          >
            많이 가는 곳
          </Text>
          <Grid
            templateColumns={`repeat(${plain === "mono" ? 2 : 3}, minmax(0, 1fr))`}
            columnGap={plain === "mono" ? 5 : 2}
            rowGap={plain === "mono" ? 0 : 2}
          >
            {popularRegions.map((region) =>
              plain === "mono" ? (
                <RegionRow
                  key={region.id}
                  region={region}
                  isSelected={region.id === selectedId}
                  onSelect={onSelect}
                />
              ) : (
                <RegionTile
                  key={region.id}
                  region={region}
                  isSelected={region.id === selectedId}
                  onSelect={onSelect}
                />
              ),
            )}
          </Grid>
        </>
      )}
    </Box>
  );
}

interface RegionItemProps {
  region: Region;
  isSelected: boolean;
  onSelect: (region: Region) => void;
}

function RegionTile({ region, isSelected, onSelect }: RegionItemProps) {
  return (
    <chakra.button
      type="button"
      display="flex"
      flexDirection="column"
      alignItems="flex-start"
      justifyContent="space-between"
      minH="88px"
      p={3.5}
      borderRadius="var(--tp-card-radius)"
      bg={isSelected ? "var(--tp-pick-bg)" : "var(--tp-card-bg)"}
      color={isSelected ? "var(--tp-pick-fg)" : "gray.900"}
      boxShadow={
        isSelected
          ? "inset 0 0 0 2px var(--tp-pick-line)"
          : "inset 0 0 0 1px var(--tp-card-line)"
      }
      cursor="pointer"
      transition="transform 0.1s"
      _active={{ transform: "scale(0.97)" }}
      aria-pressed={isSelected}
      onClick={() => onSelect(region)}
    >
      <Text fontSize="26px" lineHeight="1.1" aria-hidden="true">
        {region.flag}
      </Text>
      <Text fontSize="16px" fontWeight="bold" lineHeight="1.3">
        {region.name}
      </Text>
    </chakra.button>
  );
}

/** 흑백 테마: 칸 대신 글자와 가는 줄 */
function RegionRow({ region, isSelected, onSelect }: RegionItemProps) {
  return (
    <chakra.button
      type="button"
      display="flex"
      alignItems="baseline"
      justifyContent="space-between"
      gap={2}
      minH="56px"
      pt={3.5}
      borderBottomWidth={isSelected ? "2px" : "1px"}
      borderColor={isSelected ? "gray.900" : "gray.200"}
      textAlign="left"
      cursor="pointer"
      _active={{ bg: "gray.50" }}
      aria-pressed={isSelected}
      onClick={() => onSelect(region)}
    >
      <Text fontSize="19px" fontWeight="bold" color="gray.900">
        {region.name}
      </Text>
      <Text fontSize="13px" color="gray.600" truncate>
        {region.name === region.country ? "" : region.country}
      </Text>
    </chakra.button>
  );
}
