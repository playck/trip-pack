import { supabase } from "@/shared/service/supabase/cilent";
import type { Database } from "@/shared/types/database.type";

import type { ChecklistItem, NewItem } from "../../type";

export interface SharedItem {
  id: string;
  name: string;
  notes: string | null;
  /** 챙길 사람의 user_id. 아직 정하지 않았으면 null */
  assignee_id: string | null;
  is_checked: boolean;
  is_mine: boolean;
}

/** 유니크 제약 위반 (같은 여행에 같은 이름) */
const UNIQUE_VIOLATION = "23505";

const getUserId = async (): Promise<string> => {
  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (!session) throw new Error("로그인이 필요합니다.");
  return session.user.id;
};

const insertRows = async (
  rows: Database["public"]["Tables"]["trip_shared_items"]["Insert"][],
): Promise<void> => {
  const { error } = await supabase.from("trip_shared_items").insert(rows);
  if (error) {
    throw new Error(
      error.code === UNIQUE_VIOLATION
        ? "같은 이름의 공용 짐이 이미 있어요."
        : error.message,
    );
  }
};

export const getSharedItems = async (tripId: string): Promise<SharedItem[]> => {
  const userId = await getUserId();
  const { data, error } = await supabase
    .from("trip_shared_items")
    .select("id, name, notes, assignee_id, is_checked")
    .eq("trip_id", tripId)
    .order("created_at", { ascending: true })
    .order("name", { ascending: true });

  if (error) throw new Error(`공용 짐을 불러올 수 없습니다: ${error.message}`);

  return data.map((item) => ({
    ...item,
    // 챙긴 사람이 여행에서 나가면 담당만 비고 체크는 남는다. 다시 챙겨야 하는 짐이다
    is_checked: item.is_checked && item.assignee_id !== null,
    is_mine: item.assignee_id === userId,
  }));
};

export const createSharedItems = (
  tripId: string,
  items: NewItem[],
): Promise<void> =>
  insertRows(
    items.map(({ name, notes }) => ({
      trip_id: tripId,
      name: name.trim(),
      notes: notes?.trim() || null,
    })),
  );

/** 비어 있는 짐을 내가 맡는다. 그 사이 다른 일행이 맡았으면 덮어쓰지 않는다. */
export const claimSharedItem = async (itemId: string): Promise<void> => {
  const userId = await getUserId();
  const { data, error } = await supabase
    .from("trip_shared_items")
    .update({ assignee_id: userId, is_checked: false })
    .eq("id", itemId)
    .is("assignee_id", null)
    .select("id");

  if (error) throw new Error(error.message);
  if (data.length === 0) {
    throw new Error("다른 일행이 먼저 맡았거나 지운 짐이에요.");
  }
};

/** 챙길 사람을 바꾼다. 가방이 바뀌므로 체크는 푼다. */
export const assignSharedItem = async (
  itemId: string,
  assigneeId: string | null,
): Promise<void> => {
  const { data, error } = await supabase
    .from("trip_shared_items")
    .update({ assignee_id: assigneeId, is_checked: false })
    .eq("id", itemId)
    .select("id");

  if (error) throw new Error(error.message);
  if (data.length === 0) throw new Error("이미 지워진 짐이에요.");
};

/** 내가 맡은 짐만 체크한다. */
export const checkSharedItem = async (
  itemId: string,
  isChecked: boolean,
): Promise<void> => {
  const userId = await getUserId();
  const { data, error } = await supabase
    .from("trip_shared_items")
    .update({ is_checked: isChecked })
    .eq("id", itemId)
    .eq("assignee_id", userId)
    .select("id");

  if (error) throw new Error(error.message);
  if (data.length === 0) {
    throw new Error("챙길 사람이 바뀌었거나 지워진 짐이에요.");
  }
};

export const deleteSharedItem = async (itemId: string): Promise<void> => {
  const { error } = await supabase
    .from("trip_shared_items")
    .delete()
    .eq("id", itemId);
  if (error) throw new Error(error.message);
};

/**
 * 내 짐 하나를 공용 짐으로 옮긴다. 내가 챙기는 것으로 시작한다.
 * 먼저 넣고 나중에 지운다. 중간에 끊겨도 짐이 사라지지 않고 양쪽에 남는다.
 */
export const moveToSharedItems = async (
  tripId: string,
  item: ChecklistItem,
): Promise<void> => {
  await insertRows([
    {
      trip_id: tripId,
      name: item.name.trim(),
      notes: item.notes,
      assignee_id: await getUserId(),
      is_checked: item.is_checked ?? false,
    },
  ]);

  const { error } = await supabase
    .from("checklist_items")
    .delete()
    .eq("id", item.id);
  if (error) {
    throw new Error(
      "공용 짐에는 넣었지만 내 짐에서 지우지 못했어요. 내 짐에서 직접 지워 주세요.",
    );
  }
};
