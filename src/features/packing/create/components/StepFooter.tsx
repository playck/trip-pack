import type { ReactNode } from "react";
import { Box, Button, type ButtonProps } from "@chakra-ui/react";

import { colors } from "@/shared/constants/colors";

/** 화면 아래에 붙는 버튼 자리. 본문과 같은 흐름에 있어 낮은 창에서도 본문을 가리지 않는다. */
export default function StepFooter({ children }: { children: ReactNode }) {
  return (
    <Box
      position="sticky"
      bottom={0}
      zIndex={10}
      mt="auto"
      px="var(--tp-gutter)"
      pt={6}
      pb="calc(20px + env(safe-area-inset-bottom))"
      bgImage="linear-gradient(transparent, var(--tp-page-bg, white) 20px)"
    >
      {children}
    </Box>
  );
}

export function FooterButton(props: ButtonProps) {
  return (
    <Button
      w="full"
      h="56px"
      fontSize="17px"
      fontWeight="bold"
      borderRadius="var(--tp-button-radius)"
      colorPalette={colors.primary.palette}
      // 흐리게만 하면 배경색이 비쳐 탁해 보인다
      _disabled={{ opacity: 1, bg: "gray.200", color: "gray.500" }}
      {...props}
    />
  );
}
