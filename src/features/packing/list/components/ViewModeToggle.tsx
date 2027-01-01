import { SegmentGroup } from "@chakra-ui/react";
import { Grid3X3, List } from "lucide-react";

import { saveViewMode, type ViewMode } from "../store/viewMode";

interface ViewModeToggleProps {
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
}

/** 짐 목록을 카테고리 그리드로 볼지 리스트로 볼지 고른다. */
export default function ViewModeToggle({
  viewMode,
  onViewModeChange,
}: ViewModeToggleProps) {
  return (
    <SegmentGroup.Root
      aria-label="보기 방식"
      size="md"
      color="gray.600"
      value={viewMode}
      onValueChange={({ value }) => {
        if (!value) return;
        saveViewMode(value as ViewMode);
        onViewModeChange(value as ViewMode);
      }}
    >
      <SegmentGroup.Indicator />
      <SegmentGroup.Items
        cursor="pointer"
        _checked={{ color: "teal.700" }}
        items={[
          {
            value: "그리드",
            label: <Grid3X3 size={18} aria-label="카테고리 그리드로 보기" />,
          },
          {
            value: "일렬형식",
            label: <List size={18} aria-label="리스트로 보기" />,
          },
        ]}
      />
    </SegmentGroup.Root>
  );
}
