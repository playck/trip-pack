import { useCallback, useEffect, useMemo, useState } from "react";
import { Box, Button, Text, VStack } from "@chakra-ui/react";
import BottomSheet from "@/shared/components/BottomSheet";
import ConfirmDialog from "@/shared/components/ConfirmDialog";
import { toaster } from "@/shared/components/ui/toaster";
import { statusColors, textColors } from "@/shared/constants/colors";
import { openExternalUrl } from "@/shared/utils/nativeMessage";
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
  addConfirmedPlace,
  buildSearchQuery,
  confirmPlace,
  removePlace,
} from "../utils/savedPlaces";
import InstagramEmbed from "./InstagramEmbed";
import PlaceCandidateSheet from "./PlaceCandidateSheet";
import PlaceRow from "./PlaceRow";

interface PostDetailSheetProps {
  post: SavedPost | null;
  onClose: () => void;
  onAddToTrip: (post: SavedPost, places: ConfirmedPlace[]) => void;
}

/** 어느 장소를 찾는 중인지. placeId 가 null 이면 "장소 직접 추가". */
interface SearchTarget {
  placeId: string | null;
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
  const [showEmbed, setShowEmbed] = useState(false);
  const [isCaptionExpanded, setIsCaptionExpanded] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  const updatePlaces = useUpdatePostPlaces();
  const deletePost = useDeleteSavedPost();

  // 다른 게시물을 열면 화면 상태를 처음으로 되돌린다.
  const postId = post?.id ?? null;
  useEffect(() => {
    setSelectedIds([]);
    setSearchTarget(null);
    setShowEmbed(false);
    setIsCaptionExpanded(false);
    setIsDeleteOpen(false);
  }, [postId]);

  const selectedPlaces = useMemo(
    () =>
      (post?.places ?? []).flatMap((item) =>
        item.place && selectedIds.includes(item.id) ? [item.place] : [],
      ),
    [post, selectedIds],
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

      // 이름은 구글에서 받지 않는다. 캡션의 이름을, 직접 추가는 입력한 검색어를 쓴다.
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

      savePlaces(
        searchTarget.placeId
          ? confirmPlace(post.places, searchTarget.placeId, confirmed)
          : addConfirmedPlace(post.places, confirmed, crypto.randomUUID()),
      );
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
            {showEmbed ? (
              <InstagramEmbed sourceKey={post.source_key} />
            ) : (
              <Button
                variant="surface"
                colorPalette="gray"
                onClick={() => setShowEmbed(true)}
              >
                게시물 보기
              </Button>
            )}
            <Button
              variant="ghost"
              colorPalette="gray"
              size="sm"
              onClick={() => openExternalUrl(post.url)}
            >
              인스타그램에서 열기
            </Button>

            {post.caption && (
              <Box>
                <Text
                  fontSize="sm"
                  color={textColors.tertiary}
                  whiteSpace="pre-wrap"
                  lineClamp={isCaptionExpanded ? undefined : 4}
                >
                  {post.caption}
                </Text>
                <Button
                  variant="ghost"
                  size="xs"
                  px={0}
                  color={textColors.muted}
                  onClick={() => setIsCaptionExpanded((prev) => !prev)}
                >
                  {isCaptionExpanded ? "접기" : "더 보기"}
                </Button>
              </Box>
            )}

            <Box>
              <Text fontSize="sm" fontWeight="bold" color="gray.500" mb={1}>
                장소 {post.places.length}곳
              </Text>
              {post.places.length === 0 && (
                <Text fontSize="sm" color={textColors.muted} py={2}>
                  장소를 찾지 못했어요. 직접 추가할 수 있어요
                </Text>
              )}
              {post.places.map((place) => (
                <PlaceRow
                  key={place.id}
                  place={place}
                  isSelected={selectedIds.includes(place.id)}
                  onToggleSelect={handleToggleSelect}
                  onFind={handleFind}
                  onRemove={handleRemove}
                />
              ))}
              <Button
                variant="surface"
                colorPalette="gray"
                w="full"
                mt={3}
                onClick={() => setSearchTarget({ placeId: null, query: "" })}
              >
                장소 직접 추가
              </Button>
            </Box>

            <Button
              variant="ghost"
              size="sm"
              color={statusColors.error.palette}
              onClick={() => setIsDeleteOpen(true)}
            >
              게시물 삭제
            </Button>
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
