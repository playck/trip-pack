import { useState } from "react";
import { Box, HStack, Image, Text, VStack } from "@chakra-ui/react";
import { MapPin } from "lucide-react";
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
      position="absolute"
      inset={0}
      w="full"
      h="full"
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

/** 보관함 그리드의 한 칸. 인스타 프로필 그리드처럼 썸네일만 보여 준다. */
export default function SavedPostCard({
  post,
  onClick,
  onThumbnailError,
}: SavedPostCardProps) {
  const { total } = countPlaces(post.places);
  const author = post.author_name ?? "인스타그램 게시물";

  return (
    <Box
      as="button"
      aria-label={
        post.author_name ? `${post.author_name} 게시물 열기` : "저장한 게시물 열기"
      }
      position="relative"
      w="full"
      aspectRatio={3 / 4}
      overflow="hidden"
      bg="gray.100"
      _active={{ opacity: 0.7 }}
      onClick={() => onClick(post)}
    >
      {/* 썸네일이 없거나(캡션 붙여넣기) 깨졌을 때 보이는 글자 칸. 이미지가 뜨면 그 위를 덮는다. */}
      <VStack
        position="absolute"
        inset={0}
        p={2}
        gap={1}
        align="stretch"
        justify="center"
        textAlign="left"
      >
        <Text
          fontSize="xs"
          fontWeight="semibold"
          color={textColors.secondary}
          lineClamp={1}
        >
          {author}
        </Text>
        {post.caption && (
          <Text fontSize="xs" color={textColors.muted} lineClamp={3}>
            {post.caption}
          </Text>
        )}
      </VStack>

      {post.thumbnail_url && (
        // 주소가 바뀌면(다시 받아 오면) 깨짐 상태를 버리고 새로 그린다.
        <PostThumbnail
          key={post.thumbnail_url}
          url={post.thumbnail_url}
          onError={() => onThumbnailError(post.id)}
        />
      )}

      {total > 0 && (
        <HStack
          position="absolute"
          left={1.5}
          bottom={1.5}
          gap={0.5}
          px={1.5}
          py={0.5}
          borderRadius="md"
          bg="blackAlpha.700"
          color="white"
        >
          <MapPin size={11} />
          <Text fontSize="xs" fontWeight="semibold">
            {total}
          </Text>
        </HStack>
      )}
    </Box>
  );
}
