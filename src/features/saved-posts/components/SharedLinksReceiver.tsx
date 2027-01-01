import { useEffect, useRef } from "react";
import { supabase } from "@/shared/service/supabase/cilent";
import {
  finishSharedLinks,
  hasNativeCapability,
  requestSharedLinks,
} from "@/shared/utils/nativeMessage";
import { useSaveLinks } from "../hooks/useSaveLinks";
import { findInstagramLinks } from "../utils/instagramLinks";

/** 인스타 공유 버튼으로 기기에 쌓인 링크를, 앱을 열거나 로그인할 때 저장한다. 화면은 그리지 않는다. */
export default function SharedLinksReceiver() {
  const saveLinks = useSaveLinks();
  const isRunning = useRef(false);

  useEffect(() => {
    if (!hasNativeCapability("sharedLinks")) return;

    const receive = async () => {
      if (isRunning.current || !navigator.onLine) return;
      isRunning.current = true;
      try {
        const { data } = await supabase.auth.getSession();
        if (!data.session) return;

        const shared = await requestSharedLinks();
        if (shared.length === 0) return;
        const finished = new Set(
          (await saveLinks(findInstagramLinks(shared.join("\n")))).map(
            ({ key }) => key,
          ),
        );
        // 게시물 링크가 없는 글도 끝난 것으로 본다.
        finishSharedLinks(
          shared.filter((text) =>
            findInstagramLinks(text).every(({ key }) => finished.has(key)),
          ),
        );
      } catch {
        // 기기에 남아 있으므로 다음에 앱을 열 때 다시 시도한다
      } finally {
        isRunning.current = false;
      }
    };

    void receive();
    const handleVisible = () => {
      if (document.visibilityState === "visible") void receive();
    };
    document.addEventListener("visibilitychange", handleVisible);
    const { data } = supabase.auth.onAuthStateChange((event) => {
      // 콜백 안에서 auth 를 다시 부르면 잠금이 걸려, 끝난 뒤에 실행한다
      if (event === "SIGNED_IN") setTimeout(() => void receive(), 0);
    });
    return () => {
      document.removeEventListener("visibilitychange", handleVisible);
      data.subscription.unsubscribe();
    };
  }, [saveLinks]);

  return null;
}
