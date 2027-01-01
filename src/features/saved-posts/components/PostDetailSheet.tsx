import { useCallback, useEffect, useMemo, useState } from "react";
import { Box, Button, HStack, Separator, Text, VStack } from "@chakra-ui/react";
import BottomSheet from "@/shared/components/BottomSheet";
import ConfirmDialog from "@/shared/components/ConfirmDialog";
import { toaster } from "@/shared/components/ui/toaster";
import { statusColors, textColors } from "@/shared/constants/colors";
import {
  useDeleteSavedPost,
  useReextractPlaces,
  useUpdatePostPlaces,
} from "../services/useSavedPostMutations";
import type {
  PlaceCandidate,
  PlaceToAdd,
  PostPlace,
  SavedPlace,
  SavedPost,
} from "../types";
import {
  buildSearchQuery,
  confirmPlace,
  removePlace,
  toConfirmedPlace,
} from "../utils/savedPlaces";
import BulkFindSheet, { type FoundPlace } from "./BulkFindSheet";
import PlaceCandidateSheet from "./PlaceCandidateSheet";
import PlaceRow from "./PlaceRow";
import PostPreview from "./PostPreview";

interface PostDetailSheetProps {
  post: SavedPost | null;
  onClose: () => void;
  onAddToTrip: (places: PlaceToAdd[]) => void;
}

/** 어느 장소의 위치를 찾는 중인지. */
interface SearchTarget {
  placeId: string;
  query: string;
}

const SAVE_FAILED = "저장하지 못했어요. 잠시 후 다시 시도해 주세요";

export default function PostDetailSheet({
  post,
  onClose,
  onAddToTrip,
}: PostDetailSheetProps) {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [searchTarget, setSearchTarget] = useState<SearchTarget | null>(null);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [bulkTargets, setBulkTargets] = useState<PostPlace[]>([]);

  const updatePlaces = useUpdatePostPlaces();
  const deletePost = useDeleteSavedPost();
  const reextract = useReextractPlaces();

  // 다른 게시물을 열면 화면 상태를 처음으로 되돌린다.
  const postId = post?.id ?? null;
  useEffect(() => {
    setSelectedIds([]);
    setSearchTarget(null);
    setIsDeleteOpen(false);
    setIsEditing(false);
    setBulkTargets([]);
  }, [postId]);

  const selectedPlaces = useMemo(
    () =>
      (post?.places ?? []).flatMap((item) =>
        post && item.place && selectedIds.includes(item.id)
          ? [{ place: item.place, reason: item.reason, postUrl: post.url }]
          : [],
      ),
    [post, selectedIds],
  );

  const unconfirmed = (post?.places ?? []).filter(
    (item) => item.place === null,
  );

  const savePlaces = useCallback(
    (places: SavedPlace[]) => {
      if (!post) return;
      updatePlaces.mutate(
        { postId: post.id, places },
        {
          onError: () =>
            toaster.create({ title: SAVE_FAILED, type: "error", duration: 2500 }),
        },
      );
    },
    [post, updatePlaces],
  );

  const handleToggleSelect = useCallback((id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  }, []);

  const handleFind = useCallback((place: SavedPlace) => {
    setSearchTarget({ placeId: place.id, query: buildSearchQuery(place) });
  }, []);

  const handleRemove = useCallback(
    (id: string) => {
      if (!post) return;
      setSelectedIds((prev) => prev.filter((x) => x !== id));
      savePlaces(removePlace(post.places, id));
    },
    [post, savePlaces],
  );

  const handleSelectCandidate = useCallback(
    (candidate: PlaceCandidate, query: string) => {
      if (!post || !searchTarget) return;

      const target = post.places.find(
        (item) => item.id === searchTarget.placeId,
      );

      const confirmed = toConfirmedPlace(target?.name ?? query, candidate);

      savePlaces(confirmPlace(post.places, searchTarget.placeId, confirmed));
      setSearchTarget(null);
    },
    [post, savePlaces, searchTarget],
  );

  // 찾은 곳을 확정하고, 바로 여행에 담을 수 있게 선택해 둔다.
  const handleBulkConfirm = useCallback(
    (found: FoundPlace[]) => {
      if (!post) return;
      savePlaces(
        found.reduce(
          (places, item) => confirmPlace(places, item.placeId, item.confirmed),
          post.places,
        ),
      );
      setSelectedIds((prev) => [
        ...new Set([...prev, ...found.map((item) => item.placeId)]),
      ]);
      setBulkTargets([]);
    },
    [post, savePlaces],
  );

  const handleReextract = useCallback(async () => {
    if (!post) return;
    let title = "장소를 다시 찾지 못했어요. 잠시 후 다시 시도해 주세요";
    let type: "success" | "info" | "error" = "error";
    try {
      const result = await reextract.mutateAsync(post.id);
      if (!result.ok && result.code === "DAILY_LIMIT") {
        title = "오늘은 더 찾을 수 없어요. 내일 다시 시도해 주세요";
        type = "info";
      } else if (result.ok && result.extraction === "ok") {
        title = `장소 ${result.post.places.length}곳으로 정리했어요`;
        type = "success";
        setIsEditing(false);
      } else if (result.ok && result.extraction === "empty") {
        title = "캡션에서 장소를 찾지 못했어요";
        type = "info";
      }
    } catch {
      // 위의 기본 안내를 그대로 쓴다
    }
    toaster.create({ title, type, duration: 2500 });
  }, [post, reextract]);

  const handleDelete = useCallback(async () => {
    if (!post) return;
    try {
      await deletePost.mutateAsync(post.id);
      setIsDeleteOpen(false);
      onClose();
    } catch {
      toaster.create({
        title: "삭제하지 못했어요. 잠시 후 다시 시도해 주세요",
        type: "error",
        duration: 2500,
      });
    }
  }, [deletePost, onClose, post]);

  return (
    <>
      <BottomSheet
        isOpen={post !== null}
        onClose={onClose}
        title={post?.author_name ?? "인스타그램 게시물"}
        size="fullscreen"
        primaryButton={{
          text: `여행에 담기 (${selectedPlaces.length})`,
          onClick: () => onAddToTrip(selectedPlaces),
          disabled: selectedPlaces.length === 0,
        }}
      >
        {post && (
          <VStack align="stretch" gap={4} px={4} pt={2} pb={6}>
            {/* 게시물이 바뀌면 미리보기 상태(펼침·썸네일 깨짐)를 새로 시작한다. */}
            <PostPreview key={post.id} post={post} />

            <Separator borderColor="gray.100" />

            <Box>
              <HStack justify="space-between">
                <Text fontSize="md" fontWeight="bold" color={textColors.primary}>
                  장소 {post.places.length}곳
                </Text>
                {post.places.length > 0 && (
                  <Button
                    variant="ghost"
                    size="xs"
                    color={textColors.muted}
                    onClick={() => setIsEditing((prev) => !prev)}
                  >
                    {isEditing ? "완료" : "편집"}
                  </Button>
                )}
              </HStack>
              {unconfirmed.length > 0 && (
                <Text fontSize="xs" color={textColors.muted} mt={0.5}>
                  위치를 확인한 장소만 여행에 담을 수 있어요
                </Text>
              )}
              {unconfirmed.length > 1 && !isEditing && (
                <Button
                  w="full"
                  mt={2}
                  variant="surface"
                  colorPalette="teal"
                  borderRadius="xl"
                  onClick={() =>
                    setBulkTargets(unconfirmed.map((place) => ({ post, place })))
                  }
                >
                  위치 한 번에 찾기
                </Button>
              )}
              {post.places.length === 0 && (
                <Text fontSize="sm" color={textColors.muted} py={2}>
                  캡션에서 장소를 찾지 못했어요
                </Text>
              )}
              {post.places.map((place) => (
                <PlaceRow
                  key={place.id}
                  place={place}
                  isSelected={selectedIds.includes(place.id)}
                  isEditing={isEditing}
                  onToggleSelect={handleToggleSelect}
                  onFind={handleFind}
                  onRemove={handleRemove}
                />
              ))}
            </Box>

            {/* AI 가 실패했던 게시물이나 이유·나라가 없는 예전 게시물을 다시 읽는다. */}
            {post.caption && (isEditing || post.places.length === 0) && (
              <Button
                variant="surface"
                colorPalette="gray"
                size="sm"
                loading={reextract.isPending}
                onClick={() => void handleReextract()}
              >
                캡션에서 장소 다시 찾기
              </Button>
            )}

            {/* 장소가 없으면 편집 버튼도 없으므로 삭제 버튼을 바로 보여 준다. */}
            {(isEditing || post.places.length === 0) && (
              <Button
                variant="ghost"
                size="sm"
                color={statusColors.error.palette}
                onClick={() => setIsDeleteOpen(true)}
              >
                게시물 삭제
              </Button>
            )}
          </VStack>
        )}
      </BottomSheet>

      <PlaceCandidateSheet
        isOpen={searchTarget !== null}
        onClose={() => setSearchTarget(null)}
        initialQuery={searchTarget?.query ?? ""}
        onSelect={handleSelectCandidate}
      />

      <BulkFindSheet
        targets={bulkTargets}
        onClose={() => setBulkTargets([])}
        confirmLabel="저장"
        onConfirm={handleBulkConfirm}
      />

      <ConfirmDialog
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        title="게시물을 삭제할까요?"
        message="저장한 장소 목록도 함께 삭제돼요."
        confirmLabel="삭제"
        isDangerous
        isLoading={deletePost.isPending}
        onConfirm={handleDelete}
      />
    </>
  );
}
