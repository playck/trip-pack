import { useState } from "react";
import { Box, Button, Grid, HStack, Image, Text, VStack } from "@chakra-ui/react";
import { ChevronDown, ChevronUp, ExternalLink, Play } from "lucide-react";
import { textColors } from "@/shared/constants/colors";
import { openExternalUrl } from "@/shared/utils/nativeMessage";
import type { SavedPost } from "../types";
import InstagramEmbed from "./InstagramEmbed";

interface PostPreviewProps {
  post: SavedPost;
}

const THUMBNAIL_H = "280px";

/**
 * 상세 화면 윗부분. 썸네일·캡션을 보여 주고, 펼치면 인스타 임베드와 캡션 전체를 함께 연다.
 * 썸네일이 없거나 깨지면 캡션부터 시작한다.
 */
export default function PostPreview({ post }: PostPreviewProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isBroken, setIsBroken] = useState(false);

  const hasThumbnail = Boolean(post.thumbnail_url) && !isBroken;

  return (
    <VStack align="stretch" gap={2}>
      {hasThumbnail && !isExpanded && (
        <Box
          as="button"
          aria-label="게시물 보기"
          position="relative"
          w="full"
          h={THUMBNAIL_H}
          mb={1}
          borderRadius="lg"
          overflow="hidden"
          bg="gray.100"
          _active={{ opacity: 0.8 }}
          onClick={() => setIsExpanded(true)}
        >
          <Image
            src={post.thumbnail_url ?? undefined}
            alt=""
            w="full"
            h="full"
            objectFit="cover"
            referrerPolicy="no-referrer"
            onError={() => setIsBroken(true)}
          />
          <HStack
            position="absolute"
            top="50%"
            left="50%"
            transform="translate(-50%, -50%)"
            gap={1}
            px={3}
            py={1.5}
            borderRadius="full"
            bg="blackAlpha.700"
            color="white"
          >
            <Play size={14} />
            <Text fontSize="sm" fontWeight="semibold">
              게시물 보기
            </Text>
          </HStack>
        </Box>
      )}

      {/* 펼치면 썸네일 자리에 게시물이 열리고, 캡션 전체가 그 아래로 이어진다. */}
      {isExpanded && <InstagramEmbed sourceKey={post.source_key} />}

      {post.caption && (
        <Text
          fontSize="sm"
          color={textColors.tertiary}
          whiteSpace="pre-wrap"
          lineClamp={isExpanded ? undefined : 4}
        >
          {post.caption}
        </Text>
      )}

      {/* 펼치기는 가운데, 인스타 링크는 오른쪽. 왼쪽 빈 칸이 가운데 정렬을 잡아 준다. */}
      <Grid templateColumns="1fr auto 1fr" alignItems="center">
        <Box />
        <Button
          variant="ghost"
          size="xs"
          color={textColors.muted}
          onClick={() => setIsExpanded((prev) => !prev)}
        >
          {isExpanded ? "접기" : "펼치기"}
          {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
        </Button>
        <Button
          variant="ghost"
          size="xs"
          px={0}
          justifySelf="end"
          color={textColors.muted}
          onClick={() => openExternalUrl(post.url)}
        >
          인스타그램에서 열기
          <ExternalLink size={12} />
        </Button>
      </Grid>
    </VStack>
  );
}
