import { getDefaultStore } from "jotai";
import { tripReminderEnabledAtom } from "@/shared/store/notificationSettingsStore";

interface TripNotificationMessage {
  type: "TRIP_NOTIFICATION";
  action: "schedule" | "cancel";
  tripId: string;
  tripTitle?: string;
  startDate?: string;
}

interface NotificationPermissionMessage {
  type: "NOTIFICATION_PERMISSION";
  action: "query" | "openSettings";
}

interface HapticMessage {
  type: "HAPTIC";
  style: "light" | "medium" | "heavy" | "success" | "warning" | "error";
}

interface OpenUrlMessage {
  type: "OPEN_URL";
  url: string;
}

interface AppleSignInRequestMessage {
  type: "APPLE_SIGN_IN_REQUEST";
}

interface KakaoSignInRequestMessage {
  type: "KAKAO_SIGN_IN_REQUEST";
  /** 요청 상관번호 — 네이티브가 결과에 그대로 실어 회신(늦은 결과 오배달 차단). */
  nonce?: string;
}

interface PremiumPurchaseRequestMessage {
  type: "PREMIUM_PURCHASE_REQUEST";
  userId: string;
  productId?: string;
  /** 요청 상관번호 — 네이티브가 결과에 그대로 실어 회신(늦은 결과 오배달 차단). */
  nonce?: string;
}

interface RestorePurchasesMessage {
  type: "RESTORE_PURCHASES";
  userId: string;
  nonce?: string;
}

interface PremiumProductRequestMessage {
  type: "PREMIUM_PRODUCT_REQUEST";
  nonce?: string;
}

interface SharedLinksRequestMessage {
  type: "SHARED_LINKS_REQUEST";
  nonce?: string;
}

interface SharedLinksDoneMessage {
  type: "SHARED_LINKS_DONE";
  links: string[];
}

type NativeMessage =
  | TripNotificationMessage
  | NotificationPermissionMessage
  | HapticMessage
  | OpenUrlMessage
  | AppleSignInRequestMessage
  | KakaoSignInRequestMessage
  | PremiumPurchaseRequestMessage
  | RestorePurchasesMessage
  | PremiumProductRequestMessage
  | SharedLinksRequestMessage
  | SharedLinksDoneMessage;

export interface AppleSignInBridgeResult {
  identityToken: string;
  email: string | null;
  fullName: string | null;
  user: string;
}

interface AppleSignInResultDetail {
  ok: boolean;
  identityToken?: string;
  email?: string | null;
  fullName?: string | null;
  user?: string;
  code?: string;
  message?: string;
}

interface ScheduleData {
  tripId: string;
  tripTitle: string;
  startDate: string;
}

interface CancelData {
  tripId: string;
}

declare global {
  interface Window {
    ReactNativeWebView?: {
      postMessage: (message: string) => void;
    };
    /** RN 앱이 페이지 스크립트보다 먼저 주입하는 브릿지 정보. 구버전 앱은 주입하지 않는다. */
    __TRIP_PACK_NATIVE__?: {
      capabilities?: string[];
    };
  }
}

function postNativeMessage(message: NativeMessage) {
  if (!window.ReactNativeWebView) return;
  window.ReactNativeWebView.postMessage(JSON.stringify(message));
}

export function scheduleTripNotification(data: ScheduleData) {
  // 전역 리마인더 OFF면 신규 예약을 보내지 않는다 (모든 호출 지점 공통 게이트).
  // 취소는 OFF 상태에서도 나가야 하므로 cancel 쪽엔 게이트를 두지 않는다.
  if (!getDefaultStore().get(tripReminderEnabledAtom)) return;
  postNativeMessage({
    type: "TRIP_NOTIFICATION",
    action: "schedule",
    ...data,
  });
}

export function cancelTripNotification(data: CancelData) {
  postNativeMessage({
    type: "TRIP_NOTIFICATION",
    action: "cancel",
    ...data,
  });
}

/** 기기 알림 권한 상태 요청 — 응답은 "notification-permission-result" CustomEvent */
export function queryNotificationPermission() {
  postNativeMessage({ type: "NOTIFICATION_PERMISSION", action: "query" });
}

/** OS 앱 알림 설정 화면 열기 */
export function openAppNotificationSettings() {
  postNativeMessage({
    type: "NOTIFICATION_PERMISSION",
    action: "openSettings",
  });
}

export function triggerHaptic(style: HapticMessage["style"] = "light") {
  postNativeMessage({ type: "HAPTIC", style });
}

export function openUrl(url: string) {
  postNativeMessage({ type: "OPEN_URL", url });
}

export function isReactNativeWebView(): boolean {
  return typeof window !== "undefined" && !!window.ReactNativeWebView;
}

/** RN 앱이 지원하는 브릿지 커맨드 이름(앱 저장소 utils/webview.ts NATIVE_CAPABILITIES와 맞춘다). */
export type NativeCapability = "premiumProduct" | "kakaoLogin" | "sharedLinks";

/**
 * 현재 앱 바이너리가 해당 브릿지 커맨드를 지원하는지.
 * 구버전 앱은 목록을 주입하지 않으므로 false → 응답이 오지 않을 요청을 애초에 보내지 않는다.
 */
export function hasNativeCapability(capability: NativeCapability): boolean {
  if (!isReactNativeWebView()) return false;
  return (
    window.__TRIP_PACK_NATIVE__?.capabilities?.includes(capability) ?? false
  );
}

/**
 * 외부 URL을 연다.
 * - RN 웹뷰: OPEN_URL 브릿지로 위임 → 네이티브가 외부 브라우저/앱(쿠팡 등)으로 전환
 * - 순수 웹: 새 탭
 */
export function openExternalUrl(url: string) {
  if (isReactNativeWebView()) {
    openUrl(url);
  } else if (!/^https?:/i.test(url)) {
    // 앱 스킴(nmap:// 등)은 새 탭으로 열면 모바일 사파리가 막는다 — 현재 창에서 넘겨야 앱 열기 확인이 뜬다
    window.location.href = url;
  } else {
    window.open(url, "_blank", "noopener,noreferrer");
  }
}

/**
 * 외부 링크(<a target="_blank">)의 onClick 핸들러.
 * 앱 웹뷰에선 target=_blank가 같은 탭 웹뷰를 외부 사이트로 이동시키므로 브릿지로 외부 브라우저에서 오픈.
 */
export const openExternalOnClick =
  (url: string) => (event: { preventDefault: () => void }) => {
    event.preventDefault();
    openExternalUrl(url);
  };

const APPLE_SIGN_IN_TIMEOUT_MS = 60_000;

export function requestAppleSignIn(): Promise<AppleSignInBridgeResult> {
  return new Promise((resolve, reject) => {
    if (!isReactNativeWebView()) {
      reject(new Error("Not running inside React Native WebView"));
      return;
    }

    const handleResult = (event: Event) => {
      const detail = (event as CustomEvent<AppleSignInResultDetail>).detail;
      cleanup();
      if (detail?.ok && detail.identityToken) {
        resolve({
          identityToken: detail.identityToken,
          email: detail.email ?? null,
          fullName: detail.fullName ?? null,
          user: detail.user ?? "",
        });
      } else {
        reject(new Error(detail?.message ?? "Apple Sign In failed"));
      }
    };

    const timeoutId = window.setTimeout(() => {
      cleanup();
      reject(new Error("Apple Sign In timed out"));
    }, APPLE_SIGN_IN_TIMEOUT_MS);

    const cleanup = () => {
      window.clearTimeout(timeoutId);
      window.removeEventListener("apple-sign-in-result", handleResult);
    };

    window.addEventListener("apple-sign-in-result", handleResult, {
      once: true,
    });
    postNativeMessage({ type: "APPLE_SIGN_IN_REQUEST" });
  });
}

export type KakaoSignInBridgeResult =
  | { ok: true; idToken: string }
  | { ok: false; cancelled: boolean; message?: string };

interface KakaoSignInResultDetail extends NativeResultDetail {
  ok?: boolean;
  idToken?: string;
  cancelled?: boolean;
  code?: string;
  message?: string;
}

// 카카오톡 앱 전환 → 동의 → 복귀까지의 여유. 애플 로그인과 동일하게 잡는다.
const KAKAO_SIGN_IN_TIMEOUT_MS = 60_000;

/**
 * 네이티브 카카오 로그인을 요청한다. 카카오톡이 설치돼 있으면 앱으로 전환된다.
 * 성공 시 받은 idToken을 supabase.auth.signInWithIdToken({ provider: "kakao" })에 넘긴다.
 * 구버전 앱은 응답하지 않으므로 호출 전에 hasNativeCapability("kakaoLogin")로 걸러야 한다.
 */
export function requestKakaoSignIn(): Promise<KakaoSignInBridgeResult> {
  return awaitNativeResult<KakaoSignInResultDetail, KakaoSignInBridgeResult>({
    resultEvent: "kakao-sign-in-result",
    buildMessage: (nonce) => ({ type: "KAKAO_SIGN_IN_REQUEST", nonce }),
    mapDetail: (detail) =>
      detail?.ok && detail.idToken
        ? { ok: true, idToken: detail.idToken }
        : {
            ok: false,
            cancelled: !!detail?.cancelled,
            message: detail?.message,
          },
    timeoutMs: KAKAO_SIGN_IN_TIMEOUT_MS,
    timeoutMessage: "카카오 로그인 응답 시간이 초과되었습니다",
  });
}

export interface PremiumPurchaseResult {
  ok: boolean;
  cancelled: boolean;
  message?: string;
}

interface PremiumPurchaseResultDetail {
  ok?: boolean;
  cancelled?: boolean;
  message?: string;
  nonce?: string;
}

// 결제/복원 시트 상호작용(카드 입력/인증) 여유를 위해 길게.
const PREMIUM_PURCHASE_TIMEOUT_MS = 180_000;

const toPurchaseResult = (
  detail: PremiumPurchaseResultDetail | undefined,
): PremiumPurchaseResult => ({
  ok: !!detail?.ok,
  cancelled: !!detail?.cancelled,
  message: detail?.message,
});

function makeNonce(): string {
  const c = globalThis.crypto;
  if (c && typeof c.randomUUID === "function") return c.randomUUID();
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

interface NativeResultDetail {
  nonce?: string;
}

interface AwaitNativeResultOptions<
  TDetail extends NativeResultDetail,
  TResult,
> {
  resultEvent: string;
  buildMessage: (nonce: string) => NativeMessage;
  /** 네이티브 응답(detail)을 호출자 결과로 변환. 필드 누락에 방어적으로 작성한다. */
  mapDetail: (detail: TDetail | undefined) => TResult;
  timeoutMs: number;
  timeoutMessage: string;
}

// 네이티브에 메시지를 보내고 지정한 결과 이벤트를 기다린다.
// 요청마다 nonce를 부여하고, 응답의 nonce가 일치할 때만 수락한다
// (타임아웃 후 재시도 등에서 이전 요청의 늦은 결과가 새 요청을 오배달하는 것 방지).
function awaitNativeResult<TDetail extends NativeResultDetail, TResult>({
  resultEvent,
  buildMessage,
  mapDetail,
  timeoutMs,
  timeoutMessage,
}: AwaitNativeResultOptions<TDetail, TResult>): Promise<TResult> {
  return new Promise((resolve, reject) => {
    if (!isReactNativeWebView()) {
      reject(new Error("Not running inside React Native WebView"));
      return;
    }

    const nonce = makeNonce();

    const handleResult = (event: Event) => {
      const detail = (event as CustomEvent<TDetail>).detail;
      // 다른 요청의 늦은 결과는 무시(nonce가 있으면 일치할 때만 수락, 없으면 하위호환 수락).
      if (detail?.nonce != null && detail.nonce !== nonce) return;
      cleanup();
      resolve(mapDetail(detail));
    };

    const timeoutId = window.setTimeout(() => {
      cleanup();
      reject(new Error(timeoutMessage));
    }, timeoutMs);

    const cleanup = () => {
      window.clearTimeout(timeoutId);
      window.removeEventListener(resultEvent, handleResult);
    };

    window.addEventListener(resultEvent, handleResult);
    postNativeMessage(buildMessage(nonce));
  });
}

/**
 * 네이티브(RevenueCat)에 프리미엄 일회성 언락 구매를 요청한다.
 * userId(=Supabase uid)로 RevenueCat 식별 → 웹훅이 우리 유저에 매핑.
 * tier 갱신은 웹훅(서버 권위)이 담당. 여기서는 UX 신호만.
 */
export function requestPremiumPurchase(
  userId: string,
  productId?: string,
): Promise<PremiumPurchaseResult> {
  return awaitNativeResult<PremiumPurchaseResultDetail, PremiumPurchaseResult>({
    resultEvent: "premium-purchase-result",
    buildMessage: (nonce) => ({
      type: "PREMIUM_PURCHASE_REQUEST",
      userId,
      productId,
      nonce,
    }),
    mapDetail: toPurchaseResult,
    timeoutMs: PREMIUM_PURCHASE_TIMEOUT_MS,
    timeoutMessage: "결제 응답 시간이 초과되었습니다",
  });
}

/** 구매 복원 (비소모성 필수 — 기기 변경/재설치 시 프리미엄 재동기화). */
export function restorePremiumPurchase(
  userId: string,
): Promise<PremiumPurchaseResult> {
  return awaitNativeResult<PremiumPurchaseResultDetail, PremiumPurchaseResult>({
    resultEvent: "premium-restore-result",
    buildMessage: (nonce) => ({ type: "RESTORE_PURCHASES", userId, nonce }),
    mapDetail: toPurchaseResult,
    timeoutMs: PREMIUM_PURCHASE_TIMEOUT_MS,
    timeoutMessage: "결제 응답 시간이 초과되었습니다",
  });
}

/** 프리미엄 상품 정보(스토어 현지화 가격). RN 앱이 RevenueCat에서 조회해 회신한다. */
export interface PremiumProductInfo {
  productId: string;
  /** 스토어가 현지화한 표시용 가격 문자열(예: "₩4,900"). 계산에는 price·currencyCode를 쓴다. */
  priceString: string;
  price: number;
  currencyCode: string;
}

interface PremiumProductResultDetail extends NativeResultDetail {
  ok?: boolean;
  productId?: string;
  priceString?: string;
  price?: number;
  currencyCode?: string;
  message?: string;
}

// 가격 조회는 StoreKit 캐시로 보통 1초 안에 끝난다. 결제 시트를 기다리는 타임아웃보다 짧게.
const PREMIUM_PRODUCT_TIMEOUT_MS = 10_000;

/**
 * 프리미엄 상품의 스토어 가격을 네이티브(RevenueCat)에 요청한다. 표시용이며 결제는 requestPremiumPurchase.
 * 상품을 못 불러오면(스토어 오류·미설정) null. 구버전 앱은 응답하지 않으므로
 * 호출 전에 hasNativeCapability("premiumProduct")로 걸러야 한다.
 */
export function requestPremiumProduct(): Promise<PremiumProductInfo | null> {
  return awaitNativeResult<
    PremiumProductResultDetail,
    PremiumProductInfo | null
  >({
    resultEvent: "premium-product-result",
    buildMessage: (nonce) => ({ type: "PREMIUM_PRODUCT_REQUEST", nonce }),
    mapDetail: (detail) =>
      detail?.ok && detail.priceString
        ? {
            productId: detail.productId ?? "",
            priceString: detail.priceString,
            price: detail.price ?? 0,
            currencyCode: detail.currencyCode ?? "",
          }
        : null,
    timeoutMs: PREMIUM_PRODUCT_TIMEOUT_MS,
    timeoutMessage: "상품 정보 응답 시간이 초과되었습니다",
  });
}

interface SharedLinksResultDetail extends NativeResultDetail {
  links?: string[];
}

/**
 * 다른 앱의 공유 버튼으로 들어와 기기에 쌓인 글(링크)을 가져온다.
 * 네이티브는 finishSharedLinks 로 끝났다고 알린 것만 지운다 — 도중에 앱이 꺼져도 잃지 않는다.
 * 호출 전에 hasNativeCapability("sharedLinks")로 걸러야 한다.
 */
export function requestSharedLinks(): Promise<string[]> {
  return awaitNativeResult<SharedLinksResultDetail, string[]>({
    resultEvent: "shared-links-result",
    buildMessage: (nonce) => ({ type: "SHARED_LINKS_REQUEST", nonce }),
    mapDetail: (detail) => detail?.links ?? [],
    timeoutMs: 5_000,
    timeoutMessage: "공유한 링크를 불러오지 못했습니다",
  });
}

export function finishSharedLinks(links: string[]) {
  postNativeMessage({ type: "SHARED_LINKS_DONE", links });
}
