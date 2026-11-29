import { useCallback, useState } from "react";
import { Button, HStack, Input, Text, Textarea, VStack } from "@chakra-ui/react";
import BottomSheet from "@/shared/components/BottomSheet";
import { toaster } from "@/shared/components/ui/toaster";
import { statusColors, textColors } from "@/shared/constants/colors";
import { useExtractPost } from "../services/useSavedPostMutations";
import type { ExtractPostFailureCode, ExtractPostResult } from "../types";

interface AddPostSheetProps {
  isOpen: boolean;
  onClose: () => void;
}

type Step = "link" | "caption";

const MAX_CAPTION_LENGTH = 6000;

const INLINE_ERRORS: Partial<Record<ExtractPostFailureCode, string>> = {
  INVALID_URL: "인스타그램 게시물 링크를 넣어 주세요",
  DAILY_LIMIT: "오늘은 더 추가할 수 없어요. 내일 다시 시도해 주세요",
};

const canReadClipboard =
  typeof navigator !== "undefined" && !!navigator.clipboard?.readText;

const successMessage = (result: Extract<ExtractPostResult, { ok: true }>) => {
  if (result.existing) return "이미 저장한 게시물이에요";
  if (result.extraction === "ok") {
    return `장소 ${result.post.places.length}곳을 찾았어요`;
  }
  return "장소를 찾지 못했어요. 직접 추가할 수 있어요";
};

export default function AddPostSheet({ isOpen, onClose }: AddPostSheetProps) {
  const [step, setStep] = useState<Step>("link");
  const [url, setUrl] = useState("");
  const [caption, setCaption] = useState("");
  const [inlineError, setInlineError] = useState<string | null>(null);
  const { mutateAsync, isPending } = useExtractPost();

  const handleClose = useCallback(() => {
    setStep("link");
    setUrl("");
    setCaption("");
    setInlineError(null);
    onClose();
  }, [onClose]);

  const handlePaste = useCallback(async () => {
    try {
      setUrl((await navigator.clipboard.readText()).trim());
      setInlineError(null);
    } catch {
      // 권한 거부·미지원 — 직접 입력하면 된다
    }
  }, []);

  const handleSubmit = useCallback(async () => {
    setInlineError(null);
    try {
      const result = await mutateAsync({
        url: url.trim(),
        ...(step === "caption" ? { text: caption.trim() } : {}),
      });

      if (result.ok) {
        toaster.create({
          title: successMessage(result),
          type: result.extraction === "ok" || result.existing ? "success" : "info",
          duration: 2000,
        });
        handleClose();
        return;
      }

      if (result.code === "CAPTION_UNAVAILABLE") {
        setStep("caption");
        return;
      }

      setInlineError(INLINE_ERRORS[result.code] ?? null);
    } catch {
      toaster.create({
        title: "추가하지 못했어요. 잠시 후 다시 시도해 주세요",
        type: "error",
        duration: 2500,
      });
    }
  }, [caption, handleClose, mutateAsync, step, url]);

  const isSubmitDisabled =
    !url.trim() || (step === "caption" && !caption.trim());

  return (
    <BottomSheet
      isOpen={isOpen}
      onClose={handleClose}
      onBack={step === "caption" ? () => setStep("link") : undefined}
      title={step === "link" ? "링크 추가" : "캡션 붙여넣기"}
      primaryButton={{
        text: "추가",
        onClick: handleSubmit,
        isLoading: isPending,
        disabled: isSubmitDisabled,
      }}
    >
      <VStack align="stretch" gap={3} px={4} pb={4}>
        {step === "link" ? (
          <>
            <HStack gap={2}>
              <Input
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="인스타그램 게시물 링크"
                inputMode="url"
                autoCapitalize="none"
                autoCorrect="off"
              />
              {canReadClipboard && (
                <Button variant="surface" colorPalette="gray" onClick={handlePaste}>
                  붙여넣기
                </Button>
              )}
            </HStack>
            {isPending && (
              <Text fontSize="sm" color={textColors.muted}>
                게시물을 읽는 중이에요
              </Text>
            )}
          </>
        ) : (
          <>
            <Text fontSize="sm" color={textColors.tertiary}>
              게시물을 읽어 오지 못했어요. 캡션을 복사해 붙여넣어 주세요
            </Text>
            <Textarea
              value={caption}
              onChange={(e) =>
                setCaption(e.target.value.slice(0, MAX_CAPTION_LENGTH))
              }
              placeholder="캡션 내용"
              rows={8}
            />
          </>
        )}
        {inlineError && (
          <Text fontSize="sm" color={statusColors.error.palette}>
            {inlineError}
          </Text>
        )}
      </VStack>
    </BottomSheet>
  );
}
