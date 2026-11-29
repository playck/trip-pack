import { useState } from "react";
import { Box, HStack, Image, Text, VStack } from "@chakra-ui/react";
import dayjs from "dayjs";
import { textColors } from "@/shared/constants/colors";
import type { SavedPost } from "../types";
import { countPlaces } from "../utils/savedPlaces";

interface SavedPostCardProps {
  post: SavedPost;
  onClick: (post: SavedPost) => void;
  /** 썸네일이 안 떴을 때(주소 만료 등). 부모가 주소를 다시 받아 온다. */
  onThumbnailError: (postId: string) => void;
}

interface PostThumbnailProps {
  url: string;
  onError: () => void;
}

/** 인스타 CDN 의 이미지를 그대로 띄운다. 우리 쪽에 복사해 두지 않는다. */
function PostThumbnail({ url, onError }: PostThumbnailProps) {
  const [isBroken, setIsBroken] = useState(false);

  if (isBroken) return null;

  return (
    <Image
      src={url}
      alt=""
      w="72px"
      h="90px"
      flexShrink={0}
      borderRadius="lg"
      objectFit="cover"
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => {
        setIsBroken(true);
        onError();
      }}
    />
  );
}

export default function SavedPostCard({
  post,
  onClick,
  onThumbnailError,
}: SavedPostCardProps) {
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
      <HStack align="stretch" gap={3}>
        {post.thumbnail_url && (
          // 주소가 바뀌면(다시 받아 오면) 깨짐 상태를 버리고 새로 그린다.
          <PostThumbnail
            key={post.thumbnail_url}
            url={post.thumbnail_url}
            onError={() => onThumbnailError(post.id)}
          />
        )}
        <VStack align="stretch" gap={1.5} flex={1} minW={0}>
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
      </HStack>
    </Box>
  );
}
