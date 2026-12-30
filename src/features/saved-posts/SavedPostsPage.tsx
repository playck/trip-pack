import { useCallback, useMemo, useRef, useState } from "react";
import { Button, Center, Grid, HStack, Text, VStack } from "@chakra-ui/react";
import PageLayout from "@/shared/components/layout/PageLayout";
import LoadingSpinner from "@/shared/components/LoadingSpinner";
import { useNetworkStatus } from "@/shared/hooks/useNetworkStatus";
import { textColors } from "@/shared/constants/colors";
import { useSavedPosts } from "./services/useSavedPosts";
import { useRefreshThumbnail } from "./services/useSavedPostMutations";
import SavedPostCard from "./components/SavedPostCard";
import AddPostSheet from "./components/AddPostSheet";
import PostDetailSheet from "./components/PostDetailSheet";
import AddToTripSheet from "./components/AddToTripSheet";
import PostFilterBar from "./components/PostFilterBar";
import type { PlaceToAdd } from "./types";
import { filterPosts, listCountries } from "./utils/savedPostFilters";

const GUIDE_STEPS = [
  "인스타그램 게시물에서 공유를 누르고",
  "링크 복사를 누른 뒤",
  "여기에 붙여넣어 주세요",
] as const;

export default function SavedPostsPage() {
  const { data: posts = [], isLoading, isError } = useSavedPosts();
  const { isOnline } = useNetworkStatus();
  const [isAddOpen, setIsAddOpen] = useState(false);

  const openAdd = useCallback(() => setIsAddOpen(true), []);
  const closeAdd = useCallback(() => setIsAddOpen(false), []);

  // id 로 들고 있다가 캐시의 최신 행을 찾는다 — 장소를 확정하면 시트 내용이 바로 바뀐다.
  const [selectedPostId, setSelectedPostId] = useState<string | null>(null);
  const selectedPost = posts.find((post) => post.id === selectedPostId) ?? null;
  const closeDetail = useCallback(() => setSelectedPostId(null), []);

  const [placesToAdd, setPlacesToAdd] = useState<PlaceToAdd[] | null>(null);
  const closeTripSheet = useCallback(() => setPlacesToAdd(null), []);

  const [query, setQuery] = useState("");
  const [country, setCountry] = useState<string | null>(null);
  const countryOptions = useMemo(() => listCountries(posts), [posts]);
  // 고른 나라의 마지막 게시물을 지우면 전체로 돌아간다.
  const activeCountry =
    countryOptions.find((option) => option.code === country)?.code ?? null;
  const visiblePosts = useMemo(
    () => filterPosts(posts, { country: activeCountry, query }),
    [activeCountry, posts, query],
  );

  // 썸네일 주소는 며칠 뒤 만료된다. 안 뜬 게시물만, 이번 실행에서 한 번씩만 다시 받는다.
  const { mutate: refreshThumbnail } = useRefreshThumbnail();
  const refreshedIds = useRef(new Set<string>());
  const handleThumbnailError = useCallback(
    (postId: string) => {
      if (!isOnline || refreshedIds.current.has(postId)) return;
      refreshedIds.current.add(postId);
      refreshThumbnail(postId);
    },
    [isOnline, refreshThumbnail],
  );

  return (
    <PageLayout>
      <VStack align="stretch" gap={3} py={4}>
        <HStack justify="space-between">
          <Text fontSize="xl" fontWeight="bold" color="gray.800">
            저장한 게시물
          </Text>
          <Button
            size="sm"
            colorPalette="teal"
            borderRadius="xl"
            onClick={openAdd}
            disabled={!isOnline}
          >
            링크 추가
          </Button>
        </HStack>

        {isLoading && <LoadingSpinner />}

        {isError && (
          <Center h="30vh">
            <Text color={textColors.muted}>목록을 불러오지 못했어요.</Text>
          </Center>
        )}

        {!isLoading && !isError && posts.length === 0 && (
          <Center minH="40vh">
            <VStack gap={3}>
              <Text fontWeight="semibold" color={textColors.secondary}>
                인스타그램에서 본 여행 게시물을 모아 보세요
              </Text>
              <VStack gap={1}>
                {GUIDE_STEPS.map((line, index) => (
                  <Text key={line} fontSize="sm" color={textColors.muted}>
                    {index + 1}. {line}
                  </Text>
                ))}
              </VStack>
              <Button
                colorPalette="teal"
                borderRadius="xl"
                onClick={openAdd}
                disabled={!isOnline}
              >
                링크 추가
              </Button>
            </VStack>
          </Center>
        )}

        {posts.length > 0 && (
          <PostFilterBar
            query={query}
            onQueryChange={setQuery}
            countries={countryOptions}
            selectedCountry={activeCountry}
            onSelectCountry={setCountry}
          />
        )}

        {posts.length > 0 && visiblePosts.length === 0 && (
          <Center h="30vh">
            <Text color={textColors.muted}>찾는 게시물이 없어요</Text>
          </Center>
        )}

        {/* 인스타 프로필처럼 3열로, 화면 좌우 끝까지 채운다(PageLayout 의 px 를 되돌린다). */}
        <Grid templateColumns="repeat(3, 1fr)" gap="2px" mx={-3}>
          {visiblePosts.map((post) => (
            <SavedPostCard
              key={post.id}
              post={post}
              onClick={(clicked) => setSelectedPostId(clicked.id)}
              onThumbnailError={handleThumbnailError}
            />
          ))}
        </Grid>
      </VStack>

      <AddPostSheet isOpen={isAddOpen} onClose={closeAdd} />
      <PostDetailSheet
        post={selectedPost}
        onClose={closeDetail}
        onAddToTrip={setPlacesToAdd}
      />
      <AddToTripSheet
        isOpen={placesToAdd !== null}
        onClose={closeTripSheet}
        places={placesToAdd ?? []}
      />
    </PageLayout>
  );
}
