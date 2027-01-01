import type { ReactNode } from "react";
import { AbsoluteCenter, ProgressCircle } from "@chakra-ui/react";

interface ProgressRingProps {
  /** 0~100 */
  value: number;
  size: number;
  thickness: number;
  color?: string;
  trackColor?: string;
  children?: ReactNode;
}

/** 작은 진행 고리. 옆에 숫자가 함께 있는 자리에만 쓰므로 읽어 주지 않는다. */
export default function ProgressRing({
  value,
  size,
  thickness,
  color = "teal.500",
  trackColor = "gray.200",
  children,
}: ProgressRingProps) {
  return (
    <ProgressCircle.Root value={value} aria-hidden="true">
      <ProgressCircle.Circle
        css={{ "--size": `${size}px`, "--thickness": `${thickness}px` }}
      >
        <ProgressCircle.Track stroke={trackColor} />
        <ProgressCircle.Range stroke={color} strokeLinecap="round" />
      </ProgressCircle.Circle>
      {children && <AbsoluteCenter>{children}</AbsoluteCenter>}
    </ProgressCircle.Root>
  );
}
