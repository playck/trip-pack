import { Button, Flex } from "@chakra-ui/react";
import { Link } from "@tanstack/react-router";

import { useAppTheme } from "@/shared/hooks/useAppTheme";
import { isReactNativeWebView } from "@/shared/utils/nativeMessage";

import type { Trip } from "../types";

const SHORTCUTS = [
  ["/schedule/$tripId", "일정"],
  ["/expense/$tripId", "경비"],
] as const;

/**
 * 일정·경비 바로가기. 웹(앱 없는 일행)에서만 보인다.
 * 앱은 홈에서 어느 여행 주소를 열어도 체크리스트 탭을 띄우고, 일정·경비는 하단 탭으로 간다.
 */
export default function TripShortcuts({
  trip,
  onDark = false,
}: {
  trip: Pick<Trip, "id" | "title">;
  onDark?: boolean;
}) {
  const { plain } = useAppTheme();

  if (isReactNativeWebView()) return null;

  return (
    <Flex gap={2} mt={3} position="relative" zIndex={2}>
      {SHORTCUTS.map(([to, text]) => (
        <Button
          key={to}
          asChild
          flex={1}
          h="40px"
          borderRadius={plain === "mono" ? "full" : "xl"}
          bg={onDark ? "whiteAlpha.200" : "gray.100"}
          color={onDark ? "white" : "gray.800"}
          fontWeight="semibold"
        >
          <Link
            to={to}
            params={{ tripId: trip.id }}
            aria-label={`${trip.title} ${text}`}
          >
            {text}
          </Link>
        </Button>
      ))}
    </Flex>
  );
}
