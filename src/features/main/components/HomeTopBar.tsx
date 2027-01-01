import { Flex, IconButton, Text } from "@chakra-ui/react";
import { Link } from "@tanstack/react-router";
import { User } from "lucide-react";

/** 홈은 공용 머리글 대신 그림·사진 위에 얹는 이 줄을 쓴다. */
export default function HomeTopBar({
  onImage = false,
  title = "TRIP PACK",
}: {
  onImage?: boolean;
  title?: string;
}) {
  const color = onImage ? "white" : "gray.900";

  return (
    <Flex align="center" justify="space-between" h="50px" pl={5} pr={3}>
      <Text
        fontSize="lg"
        fontFamily="var(--tp-title-font, inherit)"
        fontWeight="var(--tp-title-weight, 700)"
        color={color}
        truncate
      >
        {title}
      </Text>
      <IconButton
        asChild
        variant="ghost"
        position="relative"
        zIndex={2}
        boxSize="44px"
        color={color}
        _hover={{ bg: onImage ? "whiteAlpha.300" : "gray.100" }}
      >
        <Link to="/mypage" aria-label="마이페이지">
          <User size={22} />
        </Link>
      </IconButton>
    </Flex>
  );
}
