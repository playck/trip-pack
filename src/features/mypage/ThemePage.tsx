import { Box, RadioCard, Text, VStack } from "@chakra-ui/react";
import { useAtom } from "jotai";

import PageLayout from "@/shared/components/layout/PageLayout";
import { colors } from "@/shared/constants/colors";
import { appThemeAtom, type AppTheme } from "@/shared/store/appThemeStore";
import { triggerHaptic } from "@/shared/utils/nativeMessage";

import ThemePreview from "./components/ThemePreview";

const OPTIONS: { value: AppTheme; label: string; description: string }[] = [
  { value: "card", label: "흰 카드", description: "정돈된 카드와 작은 색 아이콘" },
  { value: "mono", label: "흑백", description: "큰 글자와 넓은 여백" },
  { value: "widget", label: "위젯", description: "진한 색 판과 큰 숫자" },
  { value: "art", label: "그림", description: "여행지를 그린 그림과 따뜻한 색" },
  { value: "basic", label: "사진", description: "여행지 사진과 처음부터 쓰던 청록색" },
];

export default function ThemePage() {
  const [theme, setTheme] = useAtom(appThemeAtom);

  return (
    <PageLayout>
      <VStack align="stretch" gap={4} py={4}>
        <Box>
          <Text as="h1" fontSize="xl" fontWeight="bold" color="gray.800">
            화면 테마
          </Text>
          <Text fontSize="sm" color="gray.600">
            고르면 바로 바뀌어요. 언제든 다시 바꿀 수 있어요.
          </Text>
        </Box>

        <RadioCard.Root
          aria-label="화면 테마"
          colorPalette={colors.primary.palette}
          value={theme}
          onValueChange={({ value }) => {
            if (!value || value === theme) return;
            setTheme(value as AppTheme);
            triggerHaptic("light");
          }}
        >
          <VStack align="stretch" gap={4}>
            {OPTIONS.map((option) => (
              <RadioCard.Item
                key={option.value}
                value={option.value}
                bg="white"
                borderRadius="2xl"
                overflow="hidden"
              >
                <RadioCard.ItemHiddenInput />
                <ThemePreview theme={option.value} />
                <RadioCard.ItemControl>
                  <RadioCard.ItemContent>
                    <RadioCard.ItemText fontSize="md" color="gray.800">
                      {option.label}
                    </RadioCard.ItemText>
                    <RadioCard.ItemDescription color="gray.600">
                      {option.description}
                    </RadioCard.ItemDescription>
                  </RadioCard.ItemContent>
                  <RadioCard.ItemIndicator />
                </RadioCard.ItemControl>
              </RadioCard.Item>
            ))}
          </VStack>
        </RadioCard.Root>
      </VStack>
    </PageLayout>
  );
}
