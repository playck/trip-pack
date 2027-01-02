-- =====================================================================
-- 공용 짐: 일행이 함께 보고 누가 챙길지 나누는 짐
--
-- 개인 짐(checklist_categories / checklist_items)과 따로 둔다.
--   개인 짐의 접근 규칙을 건드리지 않아 내 목록이 일행에게 보일 일이 없고,
--   개인 카테고리는 작성자가 탈퇴하면 함께 지워지므로 공유 자산을 담을 수 없다.
--
-- 운영 반영: 새 테이블만 만든다. 기존 테이블과 데이터는 바꾸지 않는다. 재실행 안전(멱등).
-- =====================================================================

CREATE TABLE IF NOT EXISTS public.trip_shared_items (
    id          uuid        DEFAULT gen_random_uuid() NOT NULL,
    trip_id     uuid                                  NOT NULL,
    name        text                                  NOT NULL,
    notes       text,
    -- 챙길 사람(profiles.id). 비어 있으면 아직 정하지 않은 짐
    assignee_id uuid,
    is_checked  boolean     DEFAULT false             NOT NULL,
    created_by  uuid        DEFAULT auth.uid(),
    created_at  timestamptz DEFAULT now()             NOT NULL,
    CONSTRAINT trip_shared_items_pkey PRIMARY KEY (id),
    CONSTRAINT trip_shared_items_name_check
        CHECK (char_length(btrim(name)) BETWEEN 1 AND 100),
    CONSTRAINT trip_shared_items_trip_id_fkey
        FOREIGN KEY (trip_id) REFERENCES public.trips(id) ON DELETE CASCADE,
    -- 같은 여행의 일행만 맡을 수 있다. 여행에서 나가거나 탈퇴하면 짐은 남고 담당만 빈다.
    CONSTRAINT trip_shared_items_assignee_fkey
        FOREIGN KEY (trip_id, assignee_id)
        REFERENCES public.trip_members(trip_id, user_id)
        ON DELETE SET NULL (assignee_id),
    -- 공유 자산: 작성자가 탈퇴해도 남긴다.
    CONSTRAINT trip_shared_items_created_by_fkey
        FOREIGN KEY (created_by) REFERENCES public.profiles(id) ON DELETE SET NULL
);

-- 같은 여행에 같은 이름을 두 번 넣지 못한다. trip_id 가 선두라 목록 조회와 FK 인덱스를 겸한다.
CREATE UNIQUE INDEX IF NOT EXISTS trip_shared_items_trip_lower_name_uniq
  ON public.trip_shared_items (trip_id, lower(btrim(name)));
CREATE INDEX IF NOT EXISTS trip_shared_items_created_by_idx
  ON public.trip_shared_items (created_by) WHERE created_by IS NOT NULL;

ALTER TABLE public.trip_shared_items OWNER TO postgres;
ALTER TABLE public.trip_shared_items ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE TRIGGER trip_shared_items_created_by_immutable
  BEFORE UPDATE OF created_by ON public.trip_shared_items
  FOR EACH ROW EXECUTE FUNCTION public.forbid_created_by_change();

-- 일행이면 누구나 보고, 넣고, 담당을 바꾸고, 지운다.
DROP POLICY IF EXISTS trip_shared_items_select ON public.trip_shared_items;
CREATE POLICY trip_shared_items_select ON public.trip_shared_items
  FOR SELECT TO authenticated
  USING (trip_id IN (SELECT public.get_my_trip_ids()));

DROP POLICY IF EXISTS trip_shared_items_insert ON public.trip_shared_items;
CREATE POLICY trip_shared_items_insert ON public.trip_shared_items
  FOR INSERT TO authenticated
  WITH CHECK (trip_id IN (SELECT public.get_my_trip_ids())
              AND created_by = (SELECT auth.uid()));

DROP POLICY IF EXISTS trip_shared_items_update ON public.trip_shared_items;
CREATE POLICY trip_shared_items_update ON public.trip_shared_items
  FOR UPDATE TO authenticated
  USING (trip_id IN (SELECT public.get_my_trip_ids()))
  WITH CHECK (trip_id IN (SELECT public.get_my_trip_ids()));

DROP POLICY IF EXISTS trip_shared_items_delete ON public.trip_shared_items;
CREATE POLICY trip_shared_items_delete ON public.trip_shared_items
  FOR DELETE TO authenticated
  USING (trip_id IN (SELECT public.get_my_trip_ids()));

REVOKE ALL ON TABLE public.trip_shared_items FROM anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.trip_shared_items TO authenticated;
GRANT ALL ON TABLE public.trip_shared_items TO service_role;
