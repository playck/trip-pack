import { useCallback, useEffect, useMemo, useState } from "react";
import { Box, Button, HStack, Separator, Text, VStack } from "@chakra-ui/react";
import BottomSheet from "@/shared/components/BottomSheet";
import ConfirmDialog from "@/shared/components/ConfirmDialog";
import { toaster } from "@/shared/components/ui/toaster";
import { statusColors, textColors } from "@/shared/constants/colors";
import { mapGoogleTypesToIconKey } from "@/features/schedule/memoIcons";
import {
  useDeleteSavedPost,
  useUpdatePostPlaces,
} from "../services/useSavedPostMutations";
import type {
  ConfirmedPlace,
  PlaceCandidate,
  SavedPlace,
  SavedPost,
} from "../types";
import {
  buildSearchQuery,
  confirmPlace,
  removePlace,
} from "../utils/savedPlaces";
import PlaceCandidateSheet from "./PlaceCandidateSheet";
import PlaceRow from "./PlaceRow";
import PostPreview from "./PostPreview";

interface PostDetailSheetProps {
  post: SavedPost | null;
  onClose: () => void;
  onAddToTrip: (post: SavedPost, places: ConfirmedPlace[]) => void;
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

  const updatePlaces = useUpdatePostPlaces();
  const deletePost = useDeleteSavedPost();

  // 다른 게시물을 열면 화면 상태를 처음으로 되돌린다.
  const postId = post?.id ?? null;
  useEffect(() => {
    setSelectedIds([]);
    setSearchTarget(null);
    setIsDeleteOpen(false);
    setIsEditing(false);
  }, [postId]);

  const selectedPlaces = useMemo(
    () =>
      (post?.places ?? []).flatMap((item) =>
        item.place && selectedIds.includes(item.id) ? [item.place] : [],
      ),
    [post, selectedIds],
  );

  const hasUnconfirmed = (post?.places ?? []).some(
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

      // 이름은 구글에서 받지 않고 캡션의 이름을 쓴다.
      const target = post.places.find(
        (item) => item.id === searchTarget.placeId,
      );

      const confirmed: ConfirmedPlace = {
        placeId: candidate.placeId,
        name: target?.name ?? query,
        address: candidate.address,
        lat: candidate.lat,
        lng: candidate.lng,
        category: mapGoogleTypesToIconKey(candidate.types) ?? null,
      };

      savePlaces(confirmPlace(post.places, searchTarget.placeId, confirmed));
      setSearchTarget(null);
    },
    [post, savePlaces, searchTarget],
  );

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
          onClick: () => post && onAddToTrip(post, selectedPlaces),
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
              {hasUnconfirmed && (
                <Text fontSize="xs" color={textColors.muted} mt={0.5}>
                  위치를 확인한 장소만 여행에 담을 수 있어요
                </Text>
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
