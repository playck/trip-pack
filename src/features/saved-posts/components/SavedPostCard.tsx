import { Box, Text, VStack } from "@chakra-ui/react";
import dayjs from "dayjs";
import { textColors } from "@/shared/constants/colors";
import type { SavedPost } from "../types";
import { countPlaces } from "../utils/savedPlaces";

interface SavedPostCardProps {
  post: SavedPost;
  onClick: (post: SavedPost) => void;
}

export default function SavedPostCard({ post, onClick }: SavedPostCardProps) {
  const { total, confirmed } = countPlaces(post.places);

  return (
    <Box
      as="button"
      w="full"
      textAlign="left"
      bg="white"
      borderRadius="xl"
      borderWidth="1px"
      borderColor="gray.200"
      p={4}
      _active={{ opacity: 0.7 }}
      onClick={() => onClick(post)}
    >
      <VStack align="stretch" gap={1.5}>
        <Text fontSize="sm" fontWeight="semibold" color={textColors.secondary}>
          {post.author_name ?? "인스타그램 게시물"}
        </Text>
        {post.caption && (
          <Text fontSize="sm" color={textColors.tertiary} lineClamp={2}>
            {post.caption}
          </Text>
        )}
        <Text fontSize="xs" color={textColors.muted}>
          장소 {total}곳 · 확정 {confirmed}곳 ·{" "}
          {dayjs(post.created_at).format("YYYY.MM.DD")}
        </Text>
      </VStack>
    </Box>
  );
}
