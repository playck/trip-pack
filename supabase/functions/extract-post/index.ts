// 인스타 게시물 링크 → 캡션 → 장소 이름 → saved_posts 저장.
// 순수 로직은 lib.ts 에 있고 여기는 입출력만 다룬다.
//
// 필요한 시크릿: GEMINI_API_KEY.
// SUPABASE_URL / SUPABASE_ANON_KEY / SUPABASE_SERVICE_ROLE_KEY 는 런타임이 자동 주입.
// verify_jwt 기본값(true) 사용.
import { createClient } from "jsr:@supabase/supabase-js@2";
import {
  buildPrompt,
  parseInstagramUrl,
  parseOgMeta,
  SYSTEM_PROMPT,
  validatePlaces,
} from "./lib.ts";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL") ?? "";
const ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY") ?? "";
const SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const GEMINI_API_KEY = Deno.env.get("GEMINI_API_KEY");
const GEMINI_URL =
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent";

const DAILY_LIMIT = 30;
const FETCH_TIMEOUT_MS = 8000;
const GEMINI_TIMEOUT_MS = 20000;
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

async function fetchCaption(
  url: string,
): Promise<{ author: string | null; caption: string } | null> {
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
    console.error("caption fetch failed", error);
    return null;
  }
}

/** null = 호출 실패. 빈 배열 = 장소 없음. */
async function extractPlaces(
  text: string,
): Promise<{ name: string; hint: string | null }[] | null> {
  if (!GEMINI_API_KEY) {
    console.error("GEMINI_API_KEY not configured");
    return null;
  }

  try {
    const res = await fetch(`${GEMINI_URL}?key=${GEMINI_API_KEY}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: SYSTEM_PROMPT }] },
        contents: [{ parts: [{ text: buildPrompt(text) }] }],
        generationConfig: {
          responseMimeType: "application/json",
          temperature: 0.1,
        },
      }),
      signal: AbortSignal.timeout(GEMINI_TIMEOUT_MS),
    });

    if (!res.ok) {
      console.error("Gemini API error:", res.status, await res.text());
      return null;
    }

    const data = await res.json();
    const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
    return validatePlaces(JSON.parse(raw));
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

  let body: { url?: unknown; text?: unknown };
  try {
    body = await req.json();
  } catch {
    return json({ ok: false, code: "INVALID_URL" });
  }

  const link = typeof body.url === "string" ? parseInstagramUrl(body.url) : null;
  if (!link) return json({ ok: false, code: "INVALID_URL" });

  const pastedText =
    typeof body.text === "string" && body.text.trim() ? body.text.trim() : null;

  // 조회·저장은 사용자 권한으로 한다 — saved_posts 의 RLS 가 그대로 적용된다.
  const asUser = createClient(SUPABASE_URL, ANON_KEY, {
    global: { headers: { Authorization: authHeader } },
  });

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
  if (!pastedText) {
    const meta = await fetchCaption(link.url);
    if (!meta) return json({ ok: false, code: "CAPTION_UNAVAILABLE" });
    author = meta.author;
    caption = meta.caption;
  }

  let extraction: "ok" | "empty" | "failed" = "empty";
  let places: {
    id: string;
    name: string;
    hint: string | null;
    place: null;
  }[] = [];

  if (caption) {
    const names = await extractPlaces(caption);
    if (names === null) {
      extraction = "failed";
    } else {
      places = names.map((item) => ({
        id: crypto.randomUUID(),
        name: item.name,
        hint: item.hint,
        place: null,
      }));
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
