import { useMemo, useState } from "react";
import { Box, HStack, Text, VStack } from "@chakra-ui/react";
import { Bookmark, ChevronRight } from "lucide-react";
import BottomSheet from "@/shared/components/BottomSheet";
import Checkbox from "@/shared/components/Checkbox";
import { toaster } from "@/shared/components/ui/toaster";
import { colors, textColors } from "@/shared/constants/colors";
import { getRegionById } from "@/shared/data/regions";
import { useAddPlacesToTrip } from "../hooks/useAddPlacesToTrip";
import { useSavedPosts } from "../services/useSavedPosts";
import { useUpdatePostPlaces } from "../services/useSavedPostMutations";
import type { PlaceToAdd, PostPlace } from "../types";
import { confirmPlace } from "../utils/savedPlaces";
import { getTripSuggestions } from "../utils/savedPostFilters";
import BulkFindSheet, { type FoundPlace } from "./BulkFindSheet";

interface SavedPlaceSuggestionsProps {
  tripId: string;
  regionId: string | null | undefined;
  /** 이미 담은 곳은 제안에서 뺀다 */
  wishlists: { place_id: string | null }[];
}

function SuggestionRow({
  item: { post, place },
  isSelected,
  onToggle,
}: {
  item: PostPlace;
  isSelected: boolean;
  onToggle: (id: string) => void;
}) {
  const detail = [place.city, place.reason].filter(Boolean).join(" · ");

  return (
    <HStack gap={3} py={3} borderBottomWidth="1px" borderColor="gray.100">
      <Checkbox isChecked={isSelected} onChange={() => onToggle(place.id)} />
      <VStack
        as="button"
        align="stretch"
        textAlign="left"
        gap={0.5}
        flex={1}
        minW={0}
        onClick={() => onToggle(place.id)}
      >
        <Text fontWeight="medium" color={textColors.secondary} lineClamp={1}>
          {place.name}
        </Text>
        {detail && (
          <Text fontSize="sm" color={textColors.tertiary} lineClamp={2}>
            {detail}
          </Text>
        )}
        {post.author_name && (
          <Text fontSize="xs" color={textColors.muted} lineClamp={1}>
            {post.author_name}
          </Text>
        )}
      </VStack>
    </HStack>
  );
}

/** 저장한 게시물 중 이 여행지의 장소를 골라 '가고 싶은 곳'에 담는다. 맞는 곳이 없으면 아무것도 그리지 않는다. */
export default function SavedPlaceSuggestions({
  tripId,
  regionId,
  wishlists,
}: SavedPlaceSuggestionsProps) {
  const { data: posts = [] } = useSavedPosts();
  const updatePlaces = useUpdatePostPlaces();
  const addPlaces = useAddPlacesToTrip();
  const [isOpen, setIsOpen] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [findTargets, setFindTargets] = useState<PostPlace[]>([]);
  const [isSaving, setIsSaving] = useState(false);

  const { nearby, others } = useMemo(
    () =>
      getTripSuggestions(
        posts,
        regionId,
        new Set(wishlists.map((item) => item.place_id)),
      ),
    [posts, regionId, wishlists],
  );
  const all = [...nearby, ...others];
  const selected = all.filter(({ place }) => selectedIds.includes(place.id));
  const regionName = regionId ? getRegionById(regionId)?.name : undefined;

  const toggle = (id: string) =>
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );

  const close = () => {
    setIsOpen(false);
    setSelectedIds([]);
  };

  const save = async (found: FoundPlace[]) => {
    setIsSaving(true);

    // 찾은 위치는 게시물에도 남긴다. 실패해도 여행에 담는 것은 계속한다.
    for (const post of posts) {
      const inPost = found.filter((item) => item.postId === post.id);
      if (inPost.length === 0) continue;
      const places = inPost.reduce(
        (acc, item) => confirmPlace(acc, item.placeId, item.confirmed),
        post.places,
      );
      await updatePlaces
        .mutateAsync({ postId: post.id, places })
        .catch(() => undefined);
    }

    const toAdd = selected.flatMap(({ post, place }): PlaceToAdd[] => {
      const confirmed =
        place.place ??
        found.find((item) => item.placeId === place.id)?.confirmed;
      return confirmed
        ? [{ place: confirmed, reason: place.reason, postUrl: post.url }]
        : [];
    });
    const failed = await addPlaces(tripId, toAdd);

    setIsSaving(false);
    setFindTargets([]);
    if (failed > 0) {
      toaster.create({
        title: `${toAdd.length}곳 중 ${failed}곳을 담지 못했어요. 다시 시도해 주세요`,
        type: "error",
        duration: 2500,
      });
      return;
    }
    toaster.create({
      title: `가고 싶은 곳에 ${toAdd.length}곳을 담았어요`,
      type: "success",
      duration: 2000,
    });
    // 이번에 못 담은 곳(위치를 못 찾았거나 한 번에 찾는 수를 넘은 곳)이 있으면 목록에 남는다.
    if (toAdd.length === selected.length) close();
  };

  const handleSubmit = () => {
    const unconfirmed = selected.filter(({ place }) => place.place === null);
    if (unconfirmed.length > 0) setFindTargets(unconfirmed);
    else void save([]);
  };

  // 다 담아서 제안이 0곳이 되어도 열린 시트는 닫힐 때까지 유지한다.
  if (all.length === 0 && !isOpen) return null;

  const sections = [
    { title: `${regionName}에서 저장한 곳`, items: nearby },
    {
      title: nearby.length > 0 ? "같은 나라의 다른 곳" : "이 나라에서 저장한 곳",
      items: others,
    },
  ].filter((section) => section.items.length > 0);

  return (
    <>
      <HStack
        as="button"
        w="full"
        gap={3}
        p={3}
        mb={2}
        textAlign="left"
        borderRadius="xl"
        bg={colors.primary.subtle}
        color={colors.primary.fg}
        onClick={() => setIsOpen(true)}
      >
        <Bookmark size={18} />
        <Text flex={1} fontSize="sm" fontWeight="semibold">
          {nearby.length > 0
            ? `저장한 게시물에 ${regionName} 장소가 ${nearby.length}곳 있어요`
            : `저장한 게시물에 이 나라 장소가 ${others.length}곳 있어요`}
        </Text>
        <ChevronRight size={16} />
      </HStack>

      <BottomSheet
        isOpen={isOpen}
        onClose={close}
        title="저장한 게시물에서 담기"
        size="max"
        primaryButton={{
          text: `담기 (${selected.length})`,
          onClick: handleSubmit,
          disabled: selected.length === 0,
          isLoading: isSaving && findTargets.length === 0,
        }}
      >
        <VStack align="stretch" gap={5} px={4} pb={4}>
          {sections.map(({ title, items }) => (
            <Box key={title}>
              <Text fontSize="sm" fontWeight="bold" color={textColors.primary}>
                {title}
              </Text>
              {items.map((item) => (
                <SuggestionRow
                  key={item.place.id}
                  item={item}
                  isSelected={selectedIds.includes(item.place.id)}
                  onToggle={toggle}
                />
              ))}
            </Box>
          ))}
        </VStack>
      </BottomSheet>

      <BulkFindSheet
        targets={findTargets}
        onClose={() => setFindTargets([])}
        confirmLabel="담기"
        onConfirm={(found) => void save(found)}
        isSaving={isSaving}
      />
    </>
  );
}
