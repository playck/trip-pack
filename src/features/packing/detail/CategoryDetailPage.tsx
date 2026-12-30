import {
  Container,
  VStack,
  Text,
  Box,
  HStack,
  useDisclosure,
  IconButton,
} from "@chakra-ui/react";
import { useNavigate, useParams, useSearch } from "@tanstack/react-router";
import { ArrowLeft, Pencil, Trash2 } from "lucide-react";
import { useRef, useState } from "react";

import {
  BottomSheet,
  EditCategorySheet,
  FloatingAddButton,
} from "@/shared/components";
import StaleDataNotice from "@/shared/components/StaleDataNotice";
import { toaster } from "@/shared/components/ui/toaster";
import { HEADER_HEIGHT } from "@/shared/constants/layout";
import { colors } from "@/shared/constants/colors";
import { ESSENTIAL_CATEGORY_NAME } from "@/shared/data/essentialItemGuides";
import { useTripDetail } from "@/features/main/hooks/useTripDetail";

import PackingItemList from "./components/PackingItemList";
import { ItemForm, DeleteCategoryModal, SearchBar } from "./components";
import { useTripChecklist } from "../list/hooks/useTripChecklist";
import { useCreateItem } from "../list/hooks/useCreateItem";
import { useDeleteCategory } from "../list/hooks/useDeleteCategory";
import { useDeleteItems } from "../list/hooks/useDeleteItems";
import { useUpdateCategory } from "../list/hooks/useUpdateCategory";
import type { CategoryWithItems } from "../type";

export default function CategoryDetailPage() {
  const navigate = useNavigate();
  const nameInputRef = useRef<HTMLInputElement>(null);
  const {
    open: isDeleteModalOpen,
    onOpen: onDeleteModalOpen,
    onClose: onDeleteModalClose,
  } = useDisclosure();
  const {
    open: isEditCategoryOpen,
    onOpen: onEditCategoryOpen,
    onClose: onEditCategoryClose,
  } = useDisclosure();
  const { tripId } = useParams({
    from: "/packing/category/$tripId",
  });
  const search = useSearch({
    from: "/packing/category/$tripId",
  });
  const { category: categoryName = "", add } = search as {
    category?: string;
    add?: boolean;
  };
  // 목록의 "짐 추가"로 왔으면 추가 창을 바로 연다
  const {
    open: isOpen,
    onOpen,
    onClose,
  } = useDisclosure({ defaultOpen: !!add });
  const [searchQuery, setSearchQuery] = useState("");
  const [newItemName, setNewItemName] = useState("");
  const [newItemNotes, setNewItemNotes] = useState("");
  const [isEditMode, setIsEditMode] = useState(false);

  const { categories, error } = useTripChecklist(tripId || "");
  const { trip } = useTripDetail(tripId || "");
  const createItemMutation = useCreateItem(tripId, {
    // 창을 닫지 않고 비워서 이어서 추가하게 한다
    onSuccess: () => {
      setNewItemName("");
      setNewItemNotes("");
      nameInputRef.current?.focus();
    },
  });
  const deleteCategoryMutation = useDeleteCategory(tripId);
  const [pendingCategoryName, setPendingCategoryName] = useState<string | null>(
    null,
  );
  const updateCategoryMutation = useUpdateCategory(tripId, {
    onSuccess: () => {
      onEditCategoryClose();
      if (pendingCategoryName) {
        navigate({
          to: "/packing/category/$tripId",
          params: { tripId },
          search: { category: pendingCategoryName },
          replace: true,
        });
        setPendingCategoryName(null);
      }
    },
  });
  const deleteItemsMutation = useDeleteItems(tripId, {
    onSuccess: () => {
      setIsEditMode(false);
    },
  });

  const countryCode = trip?.country_code;
  const tripStartDate = trip?.start_date;
  const category = categories?.find(
    (cat: CategoryWithItems) => cat.name === categoryName,
  );
  const isEssentialCategory = category?.name === ESSENTIAL_CATEGORY_NAME;

  if (!category) {
    return (
      <Container maxW="6xl" py={6}>
        <Text>카테고리를 찾을 수 없습니다.</Text>
      </Container>
    );
  }

  const handleBackClick = () => {
    if (isEditMode) {
      setIsEditMode(false);
      return;
    }
    navigate({
      to: "/packing/list/$tripId",
      params: { tripId },
      search: { tripTitle: undefined },
    });
  };

  const handleAddItem = () => {
    onOpen();
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);
  };

  const handleUpdateCategory = (newName: string, newIconKey: string) => {
    if (!category?.id) return;
    setPendingCategoryName(newName);
    updateCategoryMutation.mutate({
      categoryId: category.id,
      categoryName: newName,
      iconKey: newIconKey,
    });
  };

  const handleDeleteCategory = () => {
    if (category?.id) {
      deleteCategoryMutation.mutate(category.id);
      onDeleteModalClose();
    }
  };

  const handleDeleteItems = (itemIds: string[]) => {
    deleteItemsMutation.mutate(itemIds);
  };

  const handleSaveItem = () => {
    if (createItemMutation.isPending) return;
    if (!newItemName.trim()) {
      toaster.create({
        title: "입력 오류",
        description: "아이템 이름을 입력해주세요.",
        type: "error",
        duration: 3000,
      });
      return;
    }

    if (!category?.id) {
      toaster.create({
        title: "오류가 발생했습니다",
        description: "카테고리 정보를 찾을 수 없습니다.",
        type: "error",
        duration: 3000,
      });
      return;
    }

    createItemMutation.mutate({
      categoryId: category.id,
      name: newItemName.trim(),
      notes: newItemNotes.trim() || undefined,
    });
  };

  const handleCloseItemSheet = () => {
    onClose();
    setNewItemName("");
    setNewItemNotes("");
  };

  return (
    <Box bg="var(--tp-page-bg, {colors.gray.50})" minH="100vh">
      <Container maxW="6xl" py={0} px={0}>
        <VStack gap={0} align="stretch">
          {/* 헤더 */}
          <Box
            bg="var(--tp-page-bg, white)"
            borderBottom="1px"
            borderColor="gray.200"
            px={4}
            py={2}
            position="sticky"
            top={`${HEADER_HEIGHT}px`}
            boxShadow="0 1px 2px var(--tp-header-line, rgba(0, 0, 0, 0.1))"
            zIndex={100}
          >
            <HStack gap={2} align="center" justify="space-between">
              <HStack gap={2} align="center">
                <Box
                  as="button"
                  p={1}
                  cursor="pointer"
                  onClick={handleBackClick}
                >
                  <ArrowLeft size={20} />
                </Box>
                <Text fontSize="xl" fontWeight="bold" color="gray.800">
                  {category.name}
                </Text>
              </HStack>
              <HStack gap={1}>
                {!isEssentialCategory && !isEditMode && (
                  <>
                    <IconButton
                      aria-label="카테고리 수정"
                      size="sm"
                      variant="ghost"
                      color="gray.600"
                      onClick={onEditCategoryOpen}
                    >
                      <Pencil size={18} />
                    </IconButton>
                    <IconButton
                      aria-label="카테고리 삭제"
                      size="sm"
                      variant="ghost"
                      color="red.500"
                      onClick={onDeleteModalOpen}
                    >
                      <Trash2 size={18} />
                    </IconButton>
                  </>
                )}
                {(isEditMode || category.items.length > 0) && (
                  <Box
                    as="button"
                    px={3}
                    py={1.5}
                    bg={
                      isEditMode
                        ? colors.primary.solid
                        : "var(--tp-page-tile, {colors.gray.200})"
                    }
                    color={isEditMode ? "white" : "gray.700"}
                    fontWeight="medium"
                    fontSize="sm"
                    borderRadius="md"
                    onClick={() => setIsEditMode(!isEditMode)}
                  >
                    {isEditMode ? "완료" : "편집"}
                  </Box>
                )}
              </HStack>
            </HStack>
            <SearchBar onSearch={handleSearch} />
          </Box>

          {/* 재조회 실패: 캐시된 목록은 그대로 두고 안내만 */}
          {error && (
            <Box px={5} pt={3}>
              <StaleDataNotice />
            </Box>
          )}

          <Box px={5} py={3}>
            <PackingItemList
              category={category}
              searchQuery={searchQuery}
              countryCode={countryCode}
              tripStartDate={tripStartDate}
              isEssentialCategory={isEssentialCategory}
              isEditMode={isEditMode}
              isDeleting={deleteItemsMutation.isPending}
              onDeleteItems={handleDeleteItems}
            />
          </Box>
        </VStack>
      </Container>

      {!isEditMode && (
        <>
          <FloatingAddButton
            onClick={handleAddItem}
            ariaLabel="새 아이템 추가"
          />

          <BottomSheet
            isOpen={isOpen}
            onClose={handleCloseItemSheet}
            title="새 아이템 추가"
            primaryButton={{
              text: "추가",
              onClick: handleSaveItem,
              isLoading: createItemMutation.isPending,
            }}
            secondaryButton={{
              text: "완료",
              onClick: handleCloseItemSheet,
            }}
          >
            <ItemForm
              name={newItemName}
              notes={newItemNotes}
              onNameChange={setNewItemName}
              onNotesChange={setNewItemNotes}
              onSubmit={handleSaveItem}
              nameInputRef={nameInputRef}
            />
          </BottomSheet>
        </>
      )}

      <EditCategorySheet
        isOpen={isEditCategoryOpen}
        isLoading={updateCategoryMutation.isPending}
        initialName={category.name}
        initialIconKey={category.icon_key || category.name}
        onSave={handleUpdateCategory}
        onClose={onEditCategoryClose}
      />

      <DeleteCategoryModal
        isOpen={isDeleteModalOpen}
        category={category}
        isDeleting={deleteCategoryMutation.isPending}
        onClose={onDeleteModalClose}
        onDelete={handleDeleteCategory}
      />
    </Box>
  );
}
