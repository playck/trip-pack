import { useState } from "react";
import { Box, Button, Flex, IconButton, VStack } from "@chakra-ui/react";
import { Plus, X } from "lucide-react";
import { colors } from "@/shared/constants/colors";
import { FIXED_RIGHT, PAGE_MAX_WIDTH } from "@/shared/constants/layout";
import { useAppTheme } from "@/shared/hooks/useAppTheme";
import FloatingMenuList, { type FloatingMenuItem } from "./FloatingMenuList";
export type { FloatingMenuItem };

interface FloatingAddButtonProps {
  onClick?: () => void;
  ariaLabel?: string;
  menuItems?: FloatingMenuItem[];
  bottomOffset?: number | string;
  topSlot?: React.ReactNode;
  /** 그림 없는 테마에서 + 왼쪽에 넓게 놓는 버튼. 가장 자주 하는 일 하나 */
  mainAction?: { label: string; onClick: () => void };
}

export default function FloatingAddButton({
  onClick,
  ariaLabel = "새 항목 추가",
  menuItems,
  bottomOffset = 22,
  topSlot,
  mainAction,
}: FloatingAddButtonProps) {
  const { plain } = useAppTheme();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleClick = () => {
    if (menuItems && menuItems.length > 0) {
      setIsMenuOpen(!isMenuOpen);
    } else if (onClick) {
      onClick();
    }
  };

  const handleMenuItemClick = (itemOnClick: () => void) => {
    itemOnClick();
    setIsMenuOpen(false);
  };

  return (
    <>
      <FloatingMenuList
        items={menuItems || []}
        isOpen={isMenuOpen}
        onClose={() => setIsMenuOpen(false)}
        onItemClick={handleMenuItemClick}
      />

      {plain && mainAction && !isMenuOpen && (
        <Flex
          position="fixed"
          left={0}
          right={0}
          mx="auto"
          maxW={`${PAGE_MAX_WIDTH}px`}
          bottom={0}
          zIndex={998}
          pl={4}
          pr="84px"
          pt={6}
          pb={bottomOffset}
          pointerEvents="none"
          justify={plain === "widget" ? "center" : undefined}
        >
          <Box
            position="absolute"
            inset={0}
            zIndex={-1}
            bgImage="linear-gradient(transparent, var(--tp-page-bg, white) 45%)"
          />
          <Button
            pointerEvents="auto"
            flex={plain === "widget" ? undefined : 1}
            px={7}
            h="48px"
            fontSize="md"
            fontWeight="bold"
            borderRadius={plain === "card" ? "16px" : "full"}
            colorPalette={colors.primary.palette}
            onClick={mainAction.onClick}
          >
            {mainAction.label}
          </Button>
        </Flex>
      )}

      <VStack
        position="fixed"
        bottom={bottomOffset}
        right={FIXED_RIGHT}
        zIndex={999}
        gap={3}
        align="center"
      >
        {topSlot}

        <IconButton
          aria-label={ariaLabel}
          size="lg"
          borderRadius="full"
          colorPalette={colors.primary.palette}
          variant="solid"
          shadow="lg"
          onClick={handleClick}
          transform={isMenuOpen ? "rotate(45deg)" : "rotate(0deg)"}
          transition="transform 0.2s"
        >
          {isMenuOpen ? <X color="white" /> : <Plus color="white" />}
        </IconButton>
      </VStack>
    </>
  );
}
