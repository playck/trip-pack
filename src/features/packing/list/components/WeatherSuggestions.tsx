import { Box, Button, Flex, Text } from "@chakra-ui/react";
import { useAtom } from "jotai";

import { useTripWeather } from "@/shared/components/weather/useTripWeahter";
import { colors } from "@/shared/constants/colors";

import { useCreateItem } from "../hooks/useCreateItem";
import { useTripChecklist } from "../hooks/useTripChecklist";
import { dismissedSuggestionsAtom } from "../store/dismissedSuggestionsAtom";
import { getWeatherSuggestions } from "../utils/weatherSuggestions";

interface WeatherSuggestionsProps {
  tripId: string;
  regionName?: string | null;
  startDate: string;
  endDate: string;
}

/** 예보에 필요한데 목록에 없는 준비물을 바로 추가하게 한다. */
export default function WeatherSuggestions({
  tripId,
  regionName,
  startDate,
  endDate,
}: WeatherSuggestionsProps) {
  const { categories } = useTripChecklist(tripId);
  const { data: weather } = useTripWeather({
    cityName: regionName ?? "",
    startDate,
    endDate,
  });
  const [dismissed, setDismissed] = useAtom(dismissedSuggestionsAtom);
  const createItem = useCreateItem(tripId);

  const suggestions = getWeatherSuggestions(
    weather?.forecast ?? [],
    startDate,
    categories,
  ).filter(({ itemName }) => !dismissed[tripId]?.includes(itemName));

  if (suggestions.length === 0) return null;

  const dismiss = (itemName: string) =>
    setDismissed((prev) => ({
      ...prev,
      [tripId]: [...(prev[tripId] ?? []), itemName],
    }));

  return (
    <Box
      as="section"
      aria-label="날씨에 맞춘 준비물 추천"
      bg="white"
      borderWidth="1px"
      borderColor="gray.200"
      borderRadius="2xl"
      px={4}
      py={1}
    >
      {suggestions.map(({ itemName, reason, categoryId }) => (
        <Flex key={itemName} align="center" gap={1} minH="60px">
          <Box flex={1} minW={0}>
            <Text fontSize="sm" color="gray.600">
              {reason}
            </Text>
            <Text fontWeight="semibold" color="gray.800">
              {itemName}
            </Text>
          </Box>
          <Button
            variant="ghost"
            h="44px"
            px={2}
            fontSize="sm"
            color="gray.600"
            aria-label={`${itemName} 추천 닫기`}
            onClick={() => dismiss(itemName)}
          >
            괜찮아요
          </Button>
          <Button
            variant="ghost"
            h="44px"
            px={2}
            fontSize="sm"
            fontWeight="bold"
            colorPalette={colors.primary.palette}
            aria-label={`${itemName} 추가`}
            disabled={createItem.isPending}
            onClick={() => createItem.mutate({ categoryId, name: itemName })}
          >
            추가
          </Button>
        </Flex>
      ))}
    </Box>
  );
}
