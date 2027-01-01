import { supabase } from "@/shared/service/supabase/cilent";
import type {
  CategoryWithItems,
  TripWithProgress,
  UseCreateItemsParams,
  UseUpdateItemParams,
  UseMoveItemsParams,
  UseCreateCategoryParams,
} from "../../type";
import {
  isSameName,
  mergeSameNameCategories,
  pickNewItems,
} from "../utils/mergeChecklist";

// 여행의 체크리스트 카테고리와 아이템을 가져오는 API (본인 것만)
export const getTripChecklist = async (
  tripId: string,
): Promise<CategoryWithItems[]> => {
  const {
    data: { session },
  } = await supabase.auth.getSession();
  const user = session?.user ?? null;

  if (!user) throw new Error("로그인이 필요합니다.");

  const { data, error } = await supabase
    .from("checklist_categories")
    .select("*, checklist_items(*)")
    .eq("trip_id", tripId)
    .eq("created_by", user.id)
    .order("display_order", { ascending: true });

  if (error) {
    throw new Error(`체크리스트를 불러올 수 없습니다: ${error.message}`);
  }

  if (!data || data.length === 0) {
    return [];
  }

  return data.map((category) => ({
    ...category,
    items: (category.checklist_items ?? []).sort(
      (a, b) => (a.display_order ?? 0) - (b.display_order ?? 0),
    ),
    checklist_items: undefined,
  })) as CategoryWithItems[];
};

// 체크리스트 아이템의 체크 상태를 업데이트하는 API
export const updateItemCheckedStatus = async (
  itemId: string,
  isChecked: boolean,
): Promise<void> => {
  const { error } = await supabase
    .from("checklist_items")
    .update({
      is_checked: isChecked,
      updated_at: new Date().toISOString(),
    })
    .eq("id", itemId);

  if (error) {
    throw new Error(`체크리스트 아이템 업데이트 실패: ${error.message}`);
  }
};

// 맨 끝에 붙일 때의 순서 번호
const nextOrder = (items: { display_order: number | null }[]) =>
  Math.max(0, ...items.map((item) => item.display_order ?? 0)) + 1;

// 새로운 체크리스트 아이템을 한 번에 추가하는 API. 한 요청이라 일부만 저장되는 일은 없다
export const createChecklistItems = async ({
  categoryId,
  items,
}: UseCreateItemsParams): Promise<void> => {
  const { data: existing, error: existingError } = await supabase
    .from("checklist_items")
    .select("name, display_order")
    .eq("category_id", categoryId);

  if (existingError) {
    throw new Error(`아이템 확인 실패: ${existingError.message}`);
  }

  const duplicates = items.filter((item) =>
    existing.some((e) => isSameName(e.name, item.name)),
  );
  if (duplicates.length > 0) {
    throw new Error(
      `이미 있는 아이템입니다: ${duplicates.map((d) => d.name).join(", ")}`,
    );
  }

  const startOrder = nextOrder(existing);
  const { error } = await supabase.from("checklist_items").insert(
    items.map((item, idx) => ({
      category_id: categoryId,
      name: item.name.trim(),
      notes: item.notes?.trim() || null,
      is_required: false,
      is_checked: false,
      cabin_policy: "allowed",
      cabin_notes: null,
      display_order: startOrder + idx,
    })),
  );

  if (error) {
    throw new Error(
      error.code === UNIQUE_VIOLATION
        ? "같은 이름의 아이템이 이미 있어요."
        : `아이템 추가 실패: ${error.message}`,
    );
  }
};

// 체크리스트 아이템을 업데이트하는 API
export const updateChecklistItem = async (
  params: UseUpdateItemParams,
): Promise<void> => {
  // 1. 아이템명 유효성 검사
  const name = params.name.trim();
  if (!name) {
    throw new Error("아이템 이름을 입력해주세요.");
  }

  // 2. 현재 아이템의 카테고리 ID 조회
  const { data: currentItem, error: currentError } = await supabase
    .from("checklist_items")
    .select("category_id")
    .eq("id", params.itemId)
    .single();

  if (currentError || !currentItem || !currentItem.category_id) {
    throw new Error(`아이템 정보를 찾을 수 없습니다: ${currentError?.message}`);
  }

  // 3. 같은 카테고리 내 중복 아이템명 검사
  const { data: existingItems, error: checkError } = await supabase
    .from("checklist_items")
    .select("name")
    .eq("category_id", currentItem.category_id)
    .neq("id", params.itemId);

  if (checkError) {
    throw new Error(`아이템 확인 실패: ${checkError.message}`);
  }

  // 중복 아이템명 검사
  const isDuplicate = existingItems?.some(
    (item) => item.name.toLowerCase() === name.toLowerCase(),
  );

  if (isDuplicate) {
    throw new Error("이미 존재하는 아이템 이름입니다.");
  }

  // 4. 아이템 업데이트
  const { error } = await supabase
    .from("checklist_items")
    .update({
      name: name,
      notes: params.notes?.trim() || null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", params.itemId);

  if (error) {
    throw new Error(`아이템 업데이트 실패: ${error.message}`);
  }
};

/** 유니크 제약 위반 (같은 분류에 같은 이름) */
const UNIQUE_VIOLATION = "23505";

/**
 * 아이템을 다른 카테고리의 맨 끝으로 옮기는 API.
 * 옮길 곳에 같은 이름이 있는 아이템은 그대로 두고 이름을 돌려준다.
 */
export const moveChecklistItems = async ({
  itemIds,
  categoryId,
}: UseMoveItemsParams): Promise<{ moved: string[]; skipped: string[] }> => {
  const [moving, target] = await Promise.all([
    supabase
      .from("checklist_items")
      .select("id, name")
      .in("id", itemIds)
      .order("display_order", { ascending: true }),
    supabase
      .from("checklist_items")
      .select("name, display_order")
      .eq("category_id", categoryId),
  ]);

  const readError = moving.error ?? target.error;
  if (readError || !moving.data || !target.data) {
    throw new Error(`아이템 이동 실패: ${readError?.message}`);
  }

  const movable = pickNewItems(moving.data, target.data);
  const skipped = moving.data
    .filter((item) => !movable.includes(item))
    .map((item) => item.name);
  if (movable.length === 0) {
    throw new Error(
      skipped.length > 0
        ? "옮길 카테고리에 같은 이름의 아이템이 이미 있어요."
        : "옮길 아이템을 찾을 수 없습니다.",
    );
  }

  const startOrder = nextOrder(target.data);
  // 아이템마다 순서가 달라 한 번의 update 로는 못 바꾼다. 이미 있는 id 라 upsert 가 수정으로 동작한다
  const { error } = await supabase.from("checklist_items").upsert(
    movable.map((item, idx) => ({
      id: item.id,
      name: item.name,
      category_id: categoryId,
      display_order: startOrder + idx,
    })),
  );

  if (error) {
    throw new Error(
      error.code === UNIQUE_VIOLATION
        ? "옮길 카테고리에 같은 이름의 아이템이 이미 있어요."
        : `아이템 이동 실패: ${error.message}`,
    );
  }

  return { moved: movable.map((item) => item.name), skipped };
};

// 체크리스트 아이템을 일괄 삭제하는 API
export const deleteChecklistItems = async (
  itemIds: string[],
): Promise<void> => {
  const { error } = await supabase
    .from("checklist_items")
    .delete()
    .in("id", itemIds);

  if (error) {
    throw new Error(`아이템 일괄 삭제 실패: ${error.message}`);
  }
};

// 체크리스트 아이템을 삭제하는 API
export const deleteChecklistItem = async (itemId: string): Promise<void> => {
  const { error } = await supabase
    .from("checklist_items")
    .delete()
    .eq("id", itemId);

  if (error) {
    throw new Error(`아이템 삭제 실패: ${error.message}`);
  }
};

// 여행의 체크리스트 진행 상태를 가져오는 API (RPC)
export const getTripsWithProgress = async (): Promise<TripWithProgress[]> => {
  const {
    data: { session },
  } = await supabase.auth.getSession();
  const user = session?.user ?? null;

  if (!user) return [];

  const { data, error } = await supabase.rpc(
    "get_trips_with_check_progress",
    { p_user_id: user.id },
  );

  if (error) throw new Error(`여행 목록 조회 실패: ${error.message}`);

  return data || [];
};

// 새로운 체크리스트 카테고리를 추가하는 API
export const createChecklistCategory = async (
  params: UseCreateCategoryParams,
): Promise<{ id: string }> => {
  // 1. 여행 존재 여부 및 권한 확인 + 유저 조회
  const [tripResult, userResult] = await Promise.all([
    supabase.from("trips").select("id").eq("id", params.tripId).single(),
    supabase.auth.getSession(),
  ]);

  if (tripResult.error || !tripResult.data) {
    throw new Error("존재하지 않거나 접근할 수 없는 여행입니다.");
  }

  const user = userResult.data.session?.user ?? null;
  if (!user) throw new Error("로그인이 필요합니다.");

  // 2. 카테고리명 유효성 검사
  const name = params.categoryName.trim();
  if (!name) {
    throw new Error("카테고리 이름을 입력해주세요.");
  }

  if (name.length > 15) {
    throw new Error("카테고리 이름은 15자 이하로 입력해주세요.");
  }

  // 3. 마지막 display_order 조회 (본인 카테고리 기준)
  const { data: lastCategory } = await supabase
    .from("checklist_categories")
    .select("display_order")
    .eq("trip_id", params.tripId)
    .eq("created_by", user.id)
    .order("display_order", { ascending: false })
    .limit(1)
    .maybeSingle();

  const nextDisplayOrder = (lastCategory?.display_order || 0) + 1;

  // 4. 카테고리 생성
  const { data, error } = await supabase
    .from("checklist_categories")
    .insert({
      trip_id: params.tripId,
      name: name,
      icon_key: params.iconKey,
      display_order: nextDisplayOrder,
      created_by: user.id,
    })
    .select("id")
    .single();

  if (error) {
    throw new Error(`카테고리 추가 실패: ${error.message}`);
  }

  if (!data?.id) {
    throw new Error("카테고리 추가 후 ID를 받을 수 없습니다");
  }

  return { id: data.id };
};

// 체크리스트 카테고리를 수정하는 API
export const updateChecklistCategory = async (params: {
  categoryId: string;
  categoryName: string;
  iconKey: string;
}): Promise<void> => {
  const name = params.categoryName.trim();

  if (!name) {
    throw new Error("카테고리 이름을 입력해주세요.");
  }

  if (name.length > 15) {
    throw new Error("카테고리 이름은 15자 이하로 입력해주세요.");
  }

  const { error } = await supabase
    .from("checklist_categories")
    .update({ name, icon_key: params.iconKey })
    .eq("id", params.categoryId);

  if (error) {
    throw new Error(`카테고리 수정 실패: ${error.message}`);
  }
};

// 체크리스트 카테고리를 삭제하는 API
export const deleteChecklistCategory = async (
  categoryId: string,
): Promise<void> => {
  // 1. 해당 카테고리의 모든 아이템 먼저 삭제
  const { error: itemsError } = await supabase
    .from("checklist_items")
    .delete()
    .eq("category_id", categoryId);

  if (itemsError) {
    throw new Error(`카테고리 아이템 삭제 실패: ${itemsError.message}`);
  }

  // 2. 카테고리 삭제
  const { error: categoryError } = await supabase
    .from("checklist_categories")
    .delete()
    .eq("id", categoryId);

  if (categoryError) {
    throw new Error(`카테고리 삭제 실패: ${categoryError.message}`);
  }
};

type SectionType = "packing" | "shopping" | "todo";
type CategoryWithType = CategoryWithItems & { category_type?: string };
interface ExistingCategory {
  id: string;
  name: string;
  items: { name: string; display_order: number | null }[];
}

// 종류별 아이템 행을 한 번에 넣는다
const insertItems = async (
  type: SectionType,
  categoryId: string,
  items: CategoryWithItems["items"],
  startOrder: number,
  userId: string,
): Promise<boolean> => {
  if (items.length === 0) return true;

  const rows = items.map((item, idx) => ({
    category_id: categoryId,
    name: item.name.trim(),
    notes: item.notes?.trim() || null,
    is_checked: false,
    display_order: startOrder + idx,
  }));

  if (type === "shopping") {
    const { error } = await supabase.from("shopping_items").insert(rows);
    return !error;
  }
  if (type === "todo") {
    const { error } = await supabase
      .from("todo_items")
      .insert(rows.map((row) => ({ ...row, created_by: userId })));
    return !error;
  }
  const { error } = await supabase.from("checklist_items").insert(
    rows.map((row, idx) => ({
      ...row,
      is_required: items[idx].is_required || false,
      cabin_policy: items[idx].cabin_policy || "allowed",
      cabin_notes: items[idx].cabin_notes || null,
    })),
  );
  return !error;
};

// 카테고리와 아이템을 새로 만들고 카테고리 id 를 반환한다. 실패하면 null
const insertCategory = async (
  tripId: string,
  type: SectionType,
  category: CategoryWithType,
  order: number,
  userId: string,
): Promise<string | null> => {
  const row = {
    trip_id: tripId,
    name: category.name.trim(),
    icon_key: category.icon_key || null,
    display_order: order,
    created_by: userId,
  };
  const { data, error } =
    type === "packing"
      ? await supabase
          .from("checklist_categories")
          .insert(row)
          .select("id")
          .single()
      : await supabase
          .from(CATEGORY_TABLE_MAP[type])
          .insert({ ...row, is_shared: false })
          .select("id")
          .single();

  if (error || !data?.id) return null;

  if (!(await insertItems(type, data.id, category.items, 1, userId))) {
    await supabase.from(CATEGORY_TABLE_MAP[type]).delete().eq("id", data.id);
    return null;
  }
  return data.id;
};

const CATEGORY_TABLE_MAP: Record<SectionType, "checklist_categories" | "shopping_categories" | "todo_categories"> = {
  packing: "checklist_categories",
  shopping: "shopping_categories",
  todo: "todo_categories",
};

const EXISTING_SELECT = {
  packing: "id, name, items:checklist_items(name, display_order)",
  shopping: "id, name, items:shopping_items(name, display_order)",
  todo: "id, name, items:todo_items(name, display_order)",
} as const;

// 이미 있는 내 카테고리와 그 안의 아이템 이름을 가져온다
const getExistingCategories = async (
  tripId: string,
  type: SectionType,
  userId: string,
): Promise<ExistingCategory[]> => {
  const { data, error } = await supabase
    .from(CATEGORY_TABLE_MAP[type])
    .select(EXISTING_SELECT[type])
    .eq("trip_id", tripId)
    // 일행이 공유한 카테고리에 내 항목을 섞지 않는다
    .eq("created_by", userId)
    .overrideTypes<ExistingCategory[], { merge: false }>();

  if (error) {
    throw new Error(`기존 카테고리 조회 실패: ${error.message}`);
  }
  return data;
};

// 섹션별 카테고리를 순서대로 처리한다. 같은 이름이 있으면 없는 아이템만 더한다
const processSectionCategories = async (
  tripId: string,
  type: SectionType,
  categories: CategoryWithType[],
  startOrder: number,
  userId: string,
): Promise<{
  success: number;
  mergedItems: number;
  failed: string[];
  skipped: string[];
}> => {
  const existing = await getExistingCategories(tripId, type, userId);

  let order = startOrder;
  let success = 0;
  let mergedItems = 0;
  const failed: string[] = [];
  const skipped: string[] = [];

  for (const category of mergeSameNameCategories(categories)) {
    const name = category.name.trim();
    const target = existing.find((c) => isSameName(c.name, name));

    if (target) {
      const newItems = pickNewItems(category.items, target.items);
      if (newItems.length === 0) {
        skipped.push(name);
        continue;
      }
      const startOrder = nextOrder(target.items);
      if (await insertItems(type, target.id, newItems, startOrder, userId)) {
        mergedItems += newItems.length;
      } else {
        failed.push(name);
      }
      continue;
    }

    if (await insertCategory(tripId, type, category, order, userId)) {
      success++;
      order++;
    } else {
      failed.push(name);
    }
  }

  return { success, mergedItems, failed, skipped };
};

// 체크리스트 템플릿에서 여러 카테고리와 아이템을 한 번에 추가하는 API
export const createCategoriesFromCheckList = async (
  tripId: string,
  categories: CategoryWithType[],
): Promise<{
  successCount: number;
  mergedItemCount: number;
  totalCount: number;
  failedCategories: string[];
  skippedCategories: string[];
}> => {
  // 1. 여행 존재 여부 확인 + 유저 조회 병렬 실행
  const [tripResult, userResult] = await Promise.all([
    supabase.from("trips").select("id").eq("id", tripId).single(),
    supabase.auth.getSession(),
  ]);

  if (tripResult.error || !tripResult.data) {
    throw new Error("존재하지 않거나 접근할 수 없는 여행입니다.");
  }

  const userId = userResult.data.session?.user?.id;
  if (!userId) throw new Error("로그인이 필요합니다.");

  // 2. 섹션별로 분류
  const grouped: Record<SectionType, CategoryWithType[]> = {
    packing: [],
    shopping: [],
    todo: [],
  };

  for (const cat of categories) {
    const type = (cat.category_type || "packing") as SectionType;
    (grouped[type] ?? grouped.packing).push(cat);
  }

  // 3. 사용되는 섹션만 필터 + display_order 병렬 조회
  const activeTypes = (Object.keys(grouped) as SectionType[]).filter(
    (t) => grouped[t].length > 0,
  );

  const orderResults = await Promise.all(
    activeTypes.map((type) =>
      supabase
        .from(CATEGORY_TABLE_MAP[type])
        .select("display_order")
        .eq("trip_id", tripId)
        .order("display_order", { ascending: false })
        .limit(1)
        .single()
        .then((res) => ({ type, order: (res.data?.display_order || 0) + 1 })),
    ),
  );

  const nextOrders: Record<string, number> = {};
  for (const { type, order } of orderResults) {
    nextOrders[type] = order;
  }

  // 4. 섹션별로 병렬 생성
  const sectionResults = await Promise.all(
    activeTypes.map((type) =>
      processSectionCategories(tripId, type, grouped[type], nextOrders[type], userId),
    ),
  );

  const successCount = sectionResults.reduce((s, r) => s + r.success, 0);
  const mergedItemCount = sectionResults.reduce(
    (s, r) => s + r.mergedItems,
    0,
  );
  const failedCategories = sectionResults.flatMap((r) => r.failed);
  const skippedCategories = sectionResults.flatMap((r) => r.skipped);

  return {
    successCount,
    mergedItemCount,
    totalCount: categories.length,
    failedCategories,
    skippedCategories,
  };
};
