import { Button, type ButtonProps } from "@chakra-ui/react";
import { Plus } from "lucide-react";

import { colors } from "@/shared/constants/colors";

/** 글자로 보여주는 카테고리 추가 버튼. 메뉴 안에 숨기면 찾지 못한다. */
export default function AddCategoryButton(props: ButtonProps) {
  return (
    <Button
      variant="ghost"
      h="44px"
      px={2}
      gap={1}
      fontSize="sm"
      fontWeight="bold"
      flexShrink={0}
      colorPalette={colors.primary.palette}
      {...props}
    >
      <Plus size={16} />
      카테고리 추가
    </Button>
  );
}
