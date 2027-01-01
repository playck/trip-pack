import type { ReactNode } from "react";
import { Box, Flex, Text } from "@chakra-ui/react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import dayjs from "dayjs";
import { ChevronRight, Luggage, Wallet } from "lucide-react";

import { getExpensesByTrip } from "@/features/expense/services/api";
import { queryKeys } from "@/features/packing/list/hooks/useTripChecklist";
import { getTripChecklist } from "@/features/packing/list/services/api";
import { useSharedItems } from "@/features/packing/shared/hooks/useSharedItems";
import { calculateChecklistProgress } from "@/features/packing/list/utils/progressCalculator";
import ProgressRing from "@/shared/components/ProgressRing";
import { useAppTheme } from "@/shared/hooks/useAppTheme";
import { useToday } from "@/shared/hooks/useToday";
import { isReactNativeWebView } from "@/shared/utils/nativeMessage";

interface TileProps {
  /** 없으면 누를 수 없는 칸 */
  to?: "/packing/list/$tripId" | "/expense/$tripId";
  tripId: string;
  label: string;
  value: string;
  icon: ReactNode;
  accent?: boolean;
}

function Tile({ to, tripId, label, value, icon, accent }: TileProps) {
  const { plain } = useAppTheme();
  const wrap = (children: ReactNode) =>
    to ? (
      <Link to={to} params={{ tripId }}>
        {children}
      </Link>
    ) : (
      <div>{children}</div>
    );

  if (plain === "mono") {
    return (
      <Flex
        asChild
        align="center"
        minH="56px"
        borderTopWidth="1px"
        borderColor="gray.200"
      >
        {wrap(
          <>
            <Text flex={1} fontSize="md" color="gray.600">
              {label}
            </Text>
            <Text fontSize="lg" fontWeight="semibold" color="gray.900" mr={1}>
              {value}
            </Text>
            {to && <ChevronRight size={18} />}
          </>,
        )}
      </Flex>
    );
  }

  return (
    <Box
      asChild
      flex={1}
      minW={0}
      p={4.5}
      borderRadius={plain === "widget" ? "28px" : "24px"}
      bg={accent && plain === "widget" ? "teal.200" : "white"}
    >
      {wrap(
        <>
          <Flex justify="space-between" align="center" minH="44px">
            {icon}
            <Box color="gray.400">
              {to && plain === "card" && <ChevronRight size={18} />}
            </Box>
          </Flex>
          <Text
            mt={2}
            fontSize="sm"
            color={accent && plain === "widget" ? "gray.800" : "gray.600"}
          >
            {label}
          </Text>
          <Text
            fontSize="22px"
            fontWeight="bold"
            lineHeight="1.3"
            color="gray.900"
            truncate
          >
            {value}
          </Text>
        </>,
      )}
    </Box>
  );
}

/**
 * 여행 중 홈: 남은 짐과 오늘 쓴 돈. 누르면 그 화면으로 간다.
 * 앱에서는 경비가 하단 탭 없이 홈 안에서 열려 버려, 오늘 쓴 돈은 숫자만 보여준다.
 */
export default function QuickTiles({ tripId }: { tripId: string }) {
  const { plain } = useAppTheme();
  const today = useToday();
  // 실패해도 홈은 떠야 하므로 suspense 를 쓰지 않는다. 캐시는 각 화면과 같다.
  const { data: categories } = useQuery({
    queryKey: queryKeys.tripChecklist(tripId),
    queryFn: () => getTripChecklist(tripId),
    meta: { persist: true },
  });
  const { data: expenses } = useQuery({
    queryKey: ["tripExpenses", tripId],
    queryFn: () => getExpensesByTrip(tripId),
    meta: { persist: true },
  });

  const { myItems } = useSharedItems(tripId);
  const progress = calculateChecklistProgress([
    ...(categories ?? []),
    { items: myItems },
  ]);
  const left = progress.totalItems - progress.checkedItems;
  // 경비 화면의 "오늘 쓴 돈"과 같은 규칙: 개인 지출은 뺀다
  const spent = (expenses ?? [])
    .filter(
      (expense) =>
        !expense.is_personal &&
        dayjs(expense.expense_date).format("YYYY-MM-DD") === today,
    )
    .reduce((sum, expense) => sum + expense.amount, 0);

  const isWidget = plain === "widget";
  const tiles = (
    <>
      <Tile
        to="/packing/list/$tripId"
        tripId={tripId}
        label="남은 짐"
        value={categories ? `${left}개` : "-"}
        icon={
          isWidget ? (
            <ProgressRing
              value={progress.progressPercentage}
              size={44}
              thickness={7}
            />
          ) : (
            <Box color="teal.600">
              <Luggage size={26} />
            </Box>
          )
        }
      />
      <Tile
        to={isReactNativeWebView() ? undefined : "/expense/$tripId"}
        tripId={tripId}
        label="오늘 쓴 돈"
        value={expenses ? `${spent.toLocaleString()}원` : "-"}
        accent
        icon={
          <Box color={isWidget ? "gray.900" : "purple.500"}>
            <Wallet size={26} />
          </Box>
        }
      />
    </>
  );

  return plain === "mono" ? (
    <Box px={6} mt={6}>
      {tiles}
    </Box>
  ) : (
    <Flex gap={2.5} mt={2.5} px={isWidget ? 3.5 : 4}>
      {tiles}
    </Flex>
  );
}
