import { Button, Flex } from "@chakra-ui/react";
import { ArrowDown } from "lucide-react";

import { useScheduleContext } from "../../context";
import type { Schedule } from "../../types";
import { formatDistance, type Leg } from "../../utils/route";

interface LegRowProps {
  leg: Leg;
  to: Schedule;
}

/** 두 장소 사이의 직선거리. 누르면 그 구간 길찾기를 연다 */
export default function LegRow({ leg, to }: LegRowProps) {
  const { onFindWay } = useScheduleContext();
  const distance = formatDistance(leg.meters);

  return (
    <Flex as="li" my={-1}>
      <Button
        variant="ghost"
        size="sm"
        h="36px"
        px={3}
        color="gray.600"
        fontWeight="medium"
        aria-label={`${leg.from.place_name}에서 ${to.place_name}까지 직선 ${distance}, 길찾기`}
        onClick={() => onFindWay?.(to, leg.from)}
      >
        <ArrowDown size={14} />
        직선 {distance} · 길찾기
      </Button>
    </Flex>
  );
}
