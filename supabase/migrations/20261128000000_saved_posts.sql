-- =====================================================================
-- 저장한 게시물 (인스타 링크 보관함)
--
-- saved_posts        사용자가 모아 둔 게시물 카드. 여행과 무관한 개인 소유물.
--                    장소 목록은 places(jsonb 배열)에 묶어 둔다 — 항상 게시물과
--                    함께 읽고 함께 지워지며, 저장이 한 문장으로 끝난다.
-- saved_post_usage   하루 추출·썸네일 다시 받기 횟수. Edge Function(service_role)만 읽고 쓴다.
--
-- 운영 반영: 대시보드 SQL 에디터에서 직접 실행. 재실행 안전(멱등).
-- =====================================================================

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
    WHERE n.nspname = 'public' AND p.proname = 'update_updated_at_column'
  ) THEN
    RAISE EXCEPTION 'public.update_updated_at_column() is missing.';
  END IF;
END $$;

-- ---------------------------------------------------------------------
-- saved_posts
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.saved_posts (
    id          uuid        DEFAULT gen_random_uuid() NOT NULL,
    user_id     uuid        DEFAULT auth.uid()        NOT NULL,
    source      text                                  NOT NULL,
    source_key  text                                  NOT NULL,
    url         text                                  NOT NULL,
    author_name text,
    caption     text,
    -- 인스타 CDN 의 썸네일 주소. 이미지 파일은 저장하지 않는다.
    -- 주소는 며칠 뒤 만료되고, 만료되면 Edge Function 이 다시 받아 덮어쓴다.
    thumbnail_url text,
    places      jsonb       DEFAULT '[]'::jsonb       NOT NULL,
    created_at  timestamptz DEFAULT now()             NOT NULL,
    updated_at  timestamptz DEFAULT now()             NOT NULL,
    CONSTRAINT saved_posts_pkey PRIMARY KEY (id),
    -- 개인 소유물: 탈퇴하면 함께 삭제한다.
    CONSTRAINT saved_posts_user_id_fkey
        FOREIGN KEY (user_id) REFERENCES public.profiles(id) ON DELETE CASCADE,
    CONSTRAINT saved_posts_source_check CHECK (source IN ('instagram')),
    CONSTRAINT saved_posts_places_is_array CHECK (jsonb_typeof(places) = 'array'),
    -- 같은 사람이 같은 게시물을 두 번 저장하지 못한다.
    -- user_id 가 선두라 FK 인덱스와 "내 목록" 조회를 겸한다.
    CONSTRAINT saved_posts_user_source_key_uniq UNIQUE (user_id, source, source_key)
);

ALTER TABLE public.saved_posts OWNER TO postgres;
ALTER TABLE public.saved_posts ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE TRIGGER update_saved_posts_updated_at
  BEFORE UPDATE ON public.saved_posts
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

DROP POLICY IF EXISTS saved_posts_select_own ON public.saved_posts;
CREATE POLICY saved_posts_select_own ON public.saved_posts
  FOR SELECT TO authenticated
  USING (user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS saved_posts_insert_own ON public.saved_posts;
CREATE POLICY saved_posts_insert_own ON public.saved_posts
  FOR INSERT TO authenticated
  WITH CHECK (user_id = (SELECT auth.uid()));

-- WITH CHECK 가 같은 조건이라 user_id 를 남의 것으로 바꿀 수 없다(불변 트리거 불필요).
DROP POLICY IF EXISTS saved_posts_update_own ON public.saved_posts;
CREATE POLICY saved_posts_update_own ON public.saved_posts
  FOR UPDATE TO authenticated
  USING (user_id = (SELECT auth.uid()))
  WITH CHECK (user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS saved_posts_delete_own ON public.saved_posts;
CREATE POLICY saved_posts_delete_own ON public.saved_posts
  FOR DELETE TO authenticated
  USING (user_id = (SELECT auth.uid()));

-- Supabase 기본 권한이 새 테이블에 authenticated ALL 을 준다. 걷어내고 필요한 것만 준다.
REVOKE ALL ON TABLE public.saved_posts FROM anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.saved_posts TO authenticated;
GRANT ALL ON TABLE public.saved_posts TO service_role;

-- ---------------------------------------------------------------------
-- saved_post_usage — 정책을 두지 않는다. RLS 가 켜져 있고 정책이 없으면
-- authenticated 는 아무 행도 볼 수 없다. 권한도 주지 않는다.
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.saved_post_usage (
    user_id       uuid                NOT NULL,
    day           date                NOT NULL,
    extract_count integer DEFAULT 0   NOT NULL,
    refresh_count integer DEFAULT 0   NOT NULL,
    CONSTRAINT saved_post_usage_pkey PRIMARY KEY (user_id, day),
    CONSTRAINT saved_post_usage_user_id_fkey
        FOREIGN KEY (user_id) REFERENCES public.profiles(id) ON DELETE CASCADE
);

ALTER TABLE public.saved_post_usage OWNER TO postgres;
ALTER TABLE public.saved_post_usage ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.saved_post_usage FROM anon, authenticated;
GRANT ALL ON TABLE public.saved_post_usage TO service_role;

-- 횟수를 1 올리고 한도 안인지 돌려준다. upsert 한 문장이라 동시 호출에도 정확하다.
-- 날짜는 한국 시간 기준.
CREATE OR REPLACE FUNCTION public.bump_saved_post_usage(
  p_user_id uuid,
  p_limit   integer
) RETURNS boolean
LANGUAGE sql
SET search_path = ''
AS $$
  WITH bumped AS (
    INSERT INTO public.saved_post_usage AS u (user_id, day, extract_count)
    VALUES (p_user_id, (now() AT TIME ZONE 'Asia/Seoul')::date, 1)
    ON CONFLICT (user_id, day)
      DO UPDATE SET extract_count = u.extract_count + 1
    RETURNING extract_count
  )
  SELECT extract_count <= p_limit FROM bumped;
$$;

REVOKE ALL ON FUNCTION public.bump_saved_post_usage(uuid, integer)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.bump_saved_post_usage(uuid, integer)
  TO service_role;

-- 썸네일 다시 받기 횟수. 추출 횟수와 따로 센다 — 목록을 여는 것만으로 추출 한도가 줄면 안 된다.
CREATE OR REPLACE FUNCTION public.bump_saved_post_refresh_usage(
  p_user_id uuid,
  p_limit   integer
) RETURNS boolean
LANGUAGE sql
SET search_path = ''
AS $$
  WITH bumped AS (
    INSERT INTO public.saved_post_usage AS u (user_id, day, refresh_count)
    VALUES (p_user_id, (now() AT TIME ZONE 'Asia/Seoul')::date, 1)
    ON CONFLICT (user_id, day)
      DO UPDATE SET refresh_count = u.refresh_count + 1
    RETURNING refresh_count
  )
  SELECT refresh_count <= p_limit FROM bumped;
$$;

REVOKE ALL ON FUNCTION public.bump_saved_post_refresh_usage(uuid, integer)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.bump_saved_post_refresh_usage(uuid, integer)
  TO service_role;
