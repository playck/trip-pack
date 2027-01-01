// 인스타 게시물 링크 → 캡션 → 장소 이름 → saved_posts 저장.
// { action: "refresh", postId } 로 부르면 만료된 썸네일 주소만 다시 받아 덮어쓴다.
// { action: "reextract", postId } 는 저장된 캡션에서 장소를 다시 뽑는다(하루 추출 한도에 포함).
// 순수 로직은 lib.ts 에 있고 여기는 입출력만 다룬다.
//
// 필요한 시크릿: ANTHROPIC_API_KEY.
// SUPABASE_URL / SUPABASE_ANON_KEY / SUPABASE_SERVICE_ROLE_KEY 는 런타임이 자동 주입.
// verify_jwt 기본값(true) 사용.
import { createClient } from "jsr:@supabase/supabase-js@2";
import Anthropic from "npm:@anthropic-ai/sdk@1";
import {
  buildPrompt,
  type ExtractedPlace,
  isThumbnailExpired,
  mergePlaces,
  parseInstagramUrl,
  parseOgMeta,
  SYSTEM_PROMPT,
  validatePlaces,
} from "./lib.ts";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL") ?? "";
const ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY") ?? "";
const SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const ANTHROPIC_API_KEY = Deno.env.get("ANTHROPIC_API_KEY");
// 이름 뽑기는 가장 싼 모델로 충분하다. 운영비를 0에 가깝게 유지한다.
const AI_MODEL = "claude-haiku-5-5";

const DAILY_LIMIT = 30;
// 썸네일 주소는 며칠에 한 번 만료된다. 보관함이 큰 사용자도 하루에 이만큼이면 충분하다.
const REFRESH_DAILY_LIMIT = 100;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const FETCH_TIMEOUT_MS = 8000;
const AI_TIMEOUT_MS = 20000;
// 생각에 쓴 토큰도 여기에 포함된다. 장소 40곳을 적고도 남는 크기.
const AI_MAX_TOKENS = 8000;
// 응답을 이 형식으로 강제한다. validatePlaces 가 읽는 모양과 같다.
const PLACES_FORMAT = {
  type: "json_schema",
  schema: {
    type: "object",
    properties: {
      places: {
        type: "array",
        items: {
          type: "object",
          properties: {
            name: { type: "string" },
            hint: { anyOf: [{ type: "string" }, { type: "null" }] },
            reason: { anyOf: [{ type: "string" }, { type: "null" }] },
            country: { anyOf: [{ type: "string" }, { type: "null" }] },
            city: { anyOf: [{ type: "string" }, { type: "null" }] },
          },
          required: ["name", "hint", "reason", "country", "city"],
          additionalProperties: false,
        },
      },
    },
    required: ["places"],
    additionalProperties: false,
  },
} as const;
// 브라우저를 흉내 내지 않는다(브라우저 UA 는 빈 껍데기를 받는다). 서비스 이름도 넣지 않는다.
const FETCH_USER_AGENT = "link-preview/1.0";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS_HEADERS, "Content-Type": "application/json" },
  });

async function fetchPostMeta(
  url: string,
): Promise<{
  author: string | null;
  caption: string;
  image: string | null;
} | null> {
  const headers: Record<string, string> = { "Accept-Language": "en" };
  if (FETCH_USER_AGENT) headers["User-Agent"] = FETCH_USER_AGENT;

  try {
    const res = await fetch(url, {
      headers,
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    });
    if (!res.ok) return null;
    return parseOgMeta(await res.text());
  } catch (error) {
    console.error("post fetch failed", error);
    return null;
  }
}

/** null = 호출 실패. 빈 배열 = 장소 없음. */
async function extractPlaces(text: string): Promise<ExtractedPlace[] | null> {
  if (!ANTHROPIC_API_KEY) {
    console.error("ANTHROPIC_API_KEY not configured");
    return null;
  }

  try {
    const client = new Anthropic({
      apiKey: ANTHROPIC_API_KEY,
      timeout: AI_TIMEOUT_MS,
      maxRetries: 1,
    });
    const response = await client.messages.create({
      model: AI_MODEL,
      max_tokens: AI_MAX_TOKENS,
      system: SYSTEM_PROMPT,
      messages: [{ role: "user", content: buildPrompt(text) }],
      output_config: { effort: "low", format: PLACES_FORMAT },
    });

    // 거절(refusal)이나 길이 초과(max_tokens)면 형식이 보장되지 않는다.
    if (response.stop_reason !== "end_turn") {
      console.error("place extraction stopped:", response.stop_reason);
      return null;
    }

    // 생각 블록이 앞에 올 수 있어 글자 블록을 찾아 읽는다.
    const block = response.content.find(
      (item): item is Anthropic.TextBlock => item.type === "text",
    );
    if (!block) return null;
    return validatePlaces(JSON.parse(block.text));
  } catch (error) {
    console.error("place extraction failed", error);
    return null;
  }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  const authHeader = req.headers.get("Authorization") ?? "";
  const admin = createClient(SUPABASE_URL, SERVICE_ROLE_KEY);
  const {
    data: { user },
    error: authError,
  } = await admin.auth.getUser(authHeader.replace(/^Bearer /, ""));
  if (authError || !user) return json({ error: "unauthorized" }, 401);

  let body: {
    url?: unknown;
    text?: unknown;
    keepLink?: unknown;
    action?: unknown;
    postId?: unknown;
  };
  try {
    body = await req.json();
  } catch {
    return json({ ok: false, code: "INVALID_URL" });
  }

  // 조회·저장은 사용자 권한으로 한다 — saved_posts 의 RLS 가 그대로 적용된다.
  const asUser = createClient(SUPABASE_URL, ANON_KEY, {
    global: { headers: { Authorization: authHeader } },
  });

  if (body.action === "refresh" || body.action === "reextract") {
    if (typeof body.postId !== "string" || !UUID.test(body.postId)) {
      return json({ ok: false, code: "NOT_FOUND" });
    }

    const { data: post, error: postError } = await asUser
      .from("saved_posts")
      .select("*")
      .eq("id", body.postId)
      .maybeSingle();
    if (postError) {
      console.error("post lookup failed", postError);
      return json({ error: "internal" }, 500);
    }
    if (!post) return json({ ok: false, code: "NOT_FOUND" });

    if (body.action === "reextract") {
      if (!post.caption) return json({ ok: true, post, extraction: "empty" });

      const { data: canExtract, error: extractUsageError } = await admin.rpc(
        "bump_saved_post_usage",
        { p_user_id: user.id, p_limit: DAILY_LIMIT },
      );
      if (extractUsageError) {
        console.error("usage bump failed", extractUsageError);
        return json({ error: "internal" }, 500);
      }
      if (!canExtract) return json({ ok: false, code: "DAILY_LIMIT" });

      const extracted = await extractPlaces(post.caption);
      if (extracted === null) {
        return json({ ok: true, post, extraction: "failed" });
      }
      // 이번에 못 찾았으면 지금 목록을 그대로 둔다.
      if (extracted.length === 0) {
        return json({ ok: true, post, extraction: "empty" });
      }

      const { data: merged, error: mergeError } = await asUser
        .from("saved_posts")
        .update({
          places: mergePlaces(post.places, extracted, () => crypto.randomUUID()),
        })
        .eq("id", post.id)
        .select("*")
        .maybeSingle();
      if (mergeError) {
        console.error("reextract update failed", mergeError);
        return json({ error: "internal" }, 500);
      }
      if (!merged) return json({ ok: false, code: "NOT_FOUND" });
      return json({ ok: true, post: merged, extraction: "ok" });
    }

    // 아직 유효한 주소면 인스타에 묻지 않는다. 게시물당 며칠에 한 번만 요청이 나간다.
    if (!isThumbnailExpired(post.thumbnail_url, Math.floor(Date.now() / 1000))) {
      return json({ ok: true, post });
    }

    const { data: canRefresh, error: refreshUsageError } = await admin.rpc(
      "bump_saved_post_refresh_usage",
      { p_user_id: user.id, p_limit: REFRESH_DAILY_LIMIT },
    );
    if (refreshUsageError) {
      console.error("refresh usage bump failed", refreshUsageError);
      return json({ error: "internal" }, 500);
    }
    if (!canRefresh) return json({ ok: true, post });

    // 저장된 url 도 다시 검증해 코드로 주소를 새로 만든다.
    const stored = parseInstagramUrl(post.url);
    const meta = stored ? await fetchPostMeta(stored.url) : null;

    // 못 받았으면(삭제·차단) 주소를 비운다 — 화면은 글자만 보여 주고 더 요청하지 않는다.
    const { data: updated, error: updateError } = await asUser
      .from("saved_posts")
      .update({ thumbnail_url: meta?.image ?? null })
      .eq("id", post.id)
      .select("*")
      .maybeSingle();
    if (updateError) {
      console.error("thumbnail update failed", updateError);
      return json({ error: "internal" }, 500);
    }

    return json({ ok: true, post: updated ?? post });
  }

  const link = typeof body.url === "string" ? parseInstagramUrl(body.url) : null;
  if (!link) return json({ ok: false, code: "INVALID_URL" });

  const pastedText =
    typeof body.text === "string" && body.text.trim() ? body.text.trim() : null;

  const findExisting = () =>
    asUser
      .from("saved_posts")
      .select("*")
      .eq("user_id", user.id)
      .eq("source", "instagram")
      .eq("source_key", link.key)
      .maybeSingle();

  const { data: existing, error: existingError } = await findExisting();
  if (existingError) {
    console.error("existing lookup failed", existingError);
    return json({ error: "internal" }, 500);
  }
  if (existing) {
    return json({ ok: true, post: existing, extraction: "ok", existing: true });
  }

  const { data: allowed, error: usageError } = await admin.rpc(
    "bump_saved_post_usage",
    { p_user_id: user.id, p_limit: DAILY_LIMIT },
  );
  if (usageError) {
    console.error("usage bump failed", usageError);
    return json({ error: "internal" }, 500);
  }
  if (!allowed) return json({ ok: false, code: "DAILY_LIMIT" });

  let author: string | null = null;
  let caption = pastedText ?? "";
  let thumbnailUrl: string | null = null;
  if (!pastedText) {
    const meta = await fetchPostMeta(link.url);
    // 공유로 저장할 때는 캡션을 물어볼 화면이 없다. 링크라도 남긴다.
    if (!meta && body.keepLink !== true) {
      return json({ ok: false, code: "CAPTION_UNAVAILABLE" });
    }
    author = meta?.author ?? null;
    caption = meta?.caption ?? "";
    thumbnailUrl = meta?.image ?? null;
  }

  let extraction: "ok" | "empty" | "failed" = "empty";
  let places: ReturnType<typeof mergePlaces> = [];

  if (caption) {
    const names = await extractPlaces(caption);
    if (names === null) {
      extraction = "failed";
    } else {
      places = mergePlaces([], names, () => crypto.randomUUID());
      extraction = places.length > 0 ? "ok" : "empty";
    }
  }

  // AI 가 실패해도 카드는 저장한다 — 게시물을 모아 두는 것 자체가 쓸모 있다.
  const { data: inserted, error: insertError } = await asUser
    .from("saved_posts")
    .insert({
      source: "instagram",
      source_key: link.key,
      url: link.url,
      author_name: author,
      caption: caption || null,
      thumbnail_url: thumbnailUrl,
      places,
    })
    .select("*")
    .single();

  if (insertError) {
    // 연타로 같은 게시물이 동시에 들어온 경우
    if (insertError.code === "23505") {
      const { data: again } = await findExisting();
      if (again) {
        return json({ ok: true, post: again, extraction: "ok", existing: true });
      }
    }
    console.error("insert failed", insertError);
    return json({ error: "internal" }, 500);
  }

  return json({ ok: true, post: inserted, extraction, existing: false });
});
