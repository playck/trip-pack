import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent,
  type ReactNode,
} from "react";
import { Box, Flex } from "@chakra-ui/react";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface ScrollRowProps {
  /** 값이 바뀌면 `aria-pressed="true"` 인 버튼을 가운데로 옮긴다 */
  selected: string;
  smooth?: boolean;
  children: ReactNode;
}

const DRAG_START = 5;

/**
 * 가로로 넘기는 버튼 줄. 손가락과 트랙패드는 브라우저가 넘겨 주고,
 * 마우스는 가로로 넘길 방법이 없어 끌기와 양 끝 화살표를 더한다.
 */
export default function ScrollRow({
  selected,
  smooth = false,
  children,
}: ScrollRowProps) {
  const ref = useRef<HTMLDivElement>(null);
  const drag = useRef({ active: false, moved: false, x: 0, left: 0 });
  const [edge, setEdge] = useState({ left: false, right: false });

  const updateEdge = useCallback(() => {
    const row = ref.current;
    if (!row) return;
    const left = row.scrollLeft > 4;
    const right = row.scrollLeft + row.clientWidth < row.scrollWidth - 4;
    setEdge((prev) =>
      prev.left === left && prev.right === right ? prev : { left, right },
    );
  }, []);

  useEffect(() => {
    const row = ref.current;
    if (!row) return;
    const observer = new ResizeObserver(updateEdge);
    observer.observe(row);
    if (row.firstElementChild) observer.observe(row.firstElementChild);
    return () => observer.disconnect();
  }, [updateEdge]);

  // 고른 버튼이 화면 밖에 있지 않게
  useEffect(() => {
    const row = ref.current;
    const button = row?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (!row || !button) return;
    row.scrollTo({
      left: button.offsetLeft - (row.clientWidth - button.clientWidth) / 2,
      behavior: smooth ? "smooth" : "auto",
    });
  }, [selected, smooth]);

  const handleDown = (e: PointerEvent) => {
    if (e.pointerType !== "mouse" || e.button !== 0 || !ref.current) return;
    drag.current = {
      active: true,
      moved: false,
      x: e.clientX,
      left: ref.current.scrollLeft,
    };
  };

  const handleMove = (e: PointerEvent) => {
    const { active, x, left } = drag.current;
    if (!active || !ref.current) return;
    // 줄 밖에서 버튼을 놓으면 up 을 못 받는다
    if (e.buttons === 0) {
      drag.current.active = false;
      return;
    }
    if (Math.abs(e.clientX - x) > DRAG_START) drag.current.moved = true;
    if (drag.current.moved) ref.current.scrollLeft = left - (e.clientX - x);
  };

  const page = (direction: 1 | -1) =>
    ref.current?.scrollBy({
      left: direction * ref.current.clientWidth * 0.7,
      behavior: "smooth",
    });

  return (
    <Box position="relative">
      <Box
        ref={ref}
        position="relative"
        overflowX="auto"
        css={{
          scrollbarWidth: "none",
          "&::-webkit-scrollbar": { display: "none" },
        }}
        onScroll={updateEdge}
        onPointerDown={handleDown}
        onPointerMove={handleMove}
        onPointerUp={() => {
          drag.current.active = false;
        }}
        // 끌어서 넘긴 뒤 놓은 자리의 버튼이 눌리지 않게
        onClickCapture={(e) => {
          if (!drag.current.moved) return;
          drag.current.moved = false;
          e.preventDefault();
          e.stopPropagation();
        }}
      >
        {children}
      </Box>
      {edge.left && <Arrow side="left" onClick={() => page(-1)} />}
      {edge.right && <Arrow side="right" onClick={() => page(1)} />}
    </Box>
  );
}

/** 키보드는 버튼으로 옮겨 가면 저절로 넘어가므로 마우스에만 보인다 */
function Arrow({
  side,
  onClick,
}: {
  side: "left" | "right";
  onClick: () => void;
}) {
  const Icon = side === "left" ? ChevronLeft : ChevronRight;

  return (
    <Flex
      aria-hidden="true"
      display="none"
      css={{ "@media (hover: hover) and (pointer: fine)": { display: "flex" } }}
      position="absolute"
      top="50%"
      left={side === "left" ? 1 : undefined}
      right={side === "right" ? 1 : undefined}
      transform="translateY(-50%)"
      boxSize="32px"
      align="center"
      justify="center"
      borderRadius="full"
      bg="white"
      color="gray.800"
      shadow="md"
      cursor="pointer"
      onClick={onClick}
    >
      <Icon size={18} />
    </Flex>
  );
}
