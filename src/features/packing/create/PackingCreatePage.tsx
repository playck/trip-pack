import { useEffect, useMemo, useState } from "react";
import { Box, Flex } from "@chakra-ui/react";
import { useNavigate } from "@tanstack/react-router";
import { useAtom } from "jotai";
import { ClipboardList } from "lucide-react";

import { useChecklistTemplate } from "@/features/packing/template/hooks";
import type { ChecklistTemplateWithCategories } from "@/features/packing/type";
import type { Region } from "@/shared/data/regions";
import { useAppTheme } from "@/shared/hooks/useAppTheme";
import { useAuth } from "@/shared/hooks/useAuth";
import {
  usePackingStyle,
  useUpdatePackingStyle,
} from "@/shared/service/profile";

import {
  CreateTopBar,
  FooterButton,
  LastStep,
  NightsRow,
  SelectCompanion,
  SelectDates,
  SelectPackingStyle,
  SelectRegion,
  SelectTripType,
  StepFooter,
  StepHeading,
  TemplateStartSheet,
} from "./components";
import { BASE_STEPS, Step, type StepValue } from "./constants";
import {
  INITIAL_PACKING_CREATE_STATE,
  packingCreateAtom,
} from "./store/packingCreateAtom";
import { countItems } from "./utils/countItems";
import { generateCheckList } from "./utils/generateCheckList";
import { templateToCheckList } from "./utils/templateToCheckList";
import { getNights, nightsLabel } from "./utils/tripDates";

/** LOADING 은 stepSequence 에 들어가지 않아 여기 없다. */
const HEADINGS: Partial<Record<StepValue, { title: string; hint: string }>> = {
  [Step.REGION]: {
    title: "어디로 떠나세요?",
    hint: "여행지에 맞는 준비물을 챙겨 드려요",
  },
  [Step.DATE]: {
    title: "언제 떠나세요?",
    hint: "날짜와 계절에 맞춰 짐을 골라요",
  },
  [Step.COMPANION]: {
    title: "누구와 가세요?",
    hint: "같이 가는 사람의 짐도 챙겨요",
  },
  [Step.TRIP_TYPE]: {
    title: "어떤 여행을 떠나세요?",
    hint: "고른 여행에 맞는 준비물을 더해 드려요. 건너뛰어도 돼요",
  },
  [Step.STYLE]: {
    title: "짐을 얼마나 챙기세요?",
    hint: "나중에 목록에서 빼거나 더할 수 있어요",
  },
};

export default function PackingCreatePage() {
  const navigate = useNavigate();
  const isWidget = useAppTheme().plain === "widget";
  const [step, setStep] = useState<StepValue>(Step.REGION);
  const [isTemplateOpen, setIsTemplateOpen] = useState(false);
  const [packingState, setPackingState] = useAtom(packingCreateAtom);
  const { data: templates } = useChecklistTemplate();

  const { user } = useAuth();
  const { packingStyle } = usePackingStyle(user?.id);
  const savePackingStyle = useUpdatePackingStyle(user?.id);

  useEffect(() => {
    setPackingState(INITIAL_PACKING_CREATE_STATE);
  }, [setPackingState]);

  // LastStep 이 profiles 를 조회하지 않도록 atom 에 시드해 둔다
  useEffect(() => {
    if (!packingStyle) return;
    setPackingState((prev) =>
      prev.packingStyle === packingStyle ? prev : { ...prev, packingStyle },
    );
  }, [packingStyle, setPackingState]);

  // 마운트 시 한 번만 정한다 — 도중에 바뀌면 표시 단계 수가 깜빡인다
  const [needsStyleStep] = useState(() => packingStyle === null);

  // 단계 수가 4/5로 달라져 `step + 1` 인덱스 산술이 성립하지 않는다
  const stepSequence = useMemo<StepValue[]>(
    () => (needsStyleStep ? [...BASE_STEPS, Step.STYLE] : BASE_STEPS),
    [needsStyleStep],
  );

  const itemCount = useMemo(
    () =>
      step === Step.TRIP_TYPE || step === Step.STYLE
        ? countItems(
            generateCheckList(
              packingState,
              packingState.packingStyle ?? "full",
            ),
          )
        : 0,
    [step, packingState],
  );

  const goTo = (next: StepValue) => {
    window.scrollTo(0, 0);
    setStep(next);
  };

  if (step === Step.LOADING) return <LastStep />;

  const currentIndex = stepSequence.indexOf(step);
  const isLastStep = currentIndex === stepSequence.length - 1;
  const goNext = () => goTo(stepSequence[currentIndex + 1]);

  const handleBack = () => {
    if (currentIndex > 0) goTo(stepSequence[currentIndex - 1]);
    else navigate({ to: "/main" });
  };

  const handleSelectRegion = (region: Region) => {
    setPackingState((prev) => ({ ...prev, region }));
    goNext();
  };

  const handleCreate = () => {
    setPackingState((prev) => ({
      ...prev,
      startMode: "auto",
      generatedCheckList: undefined,
    }));
    if (step === Step.STYLE && packingState.packingStyle) {
      savePackingStyle.mutate(packingState.packingStyle);
    }
    goTo(Step.LOADING);
  };

  // 템플릿은 generateCheckList 를 안 타서 성향과 무관하므로 성향 질문을 건너뛴다
  const handleSelectTemplate = (template: ChecklistTemplateWithCategories) => {
    setPackingState((prev) => ({
      ...prev,
      startMode: "template",
      generatedCheckList: templateToCheckList(
        template.template_categories ?? [],
      ),
    }));
    setIsTemplateOpen(false);
    goTo(Step.LOADING);
  };

  const { dates, region, companion } = packingState;
  const nights = getNights(dates);
  const heading = HEADINGS[step];
  const savedTemplates = (templates ?? []) as ChecklistTemplateWithCategories[];

  return (
    <Flex
      direction="column"
      minH="calc(100dvh - env(safe-area-inset-top) - env(safe-area-inset-bottom))"
    >
      <CreateTopBar
        current={currentIndex}
        total={stepSequence.length}
        onBack={handleBack}
      />
      {heading && <StepHeading step={step} {...heading} onEdit={goTo} />}

      <Box px="var(--tp-gutter)" pt={isWidget ? 3.5 : 5} pb={2}>
        {step === Step.REGION && <SelectRegion onSelect={handleSelectRegion} />}
        {step === Step.DATE && <SelectDates />}
        {step === Step.COMPANION && <SelectCompanion />}
        {step === Step.TRIP_TYPE && <SelectTripType />}
        {step === Step.STYLE && <SelectPackingStyle />}
      </Box>

      {step === Step.REGION && region && (
        <StepFooter>
          <FooterButton onClick={goNext}>
            {region.name} 그대로 두기
          </FooterButton>
        </StepFooter>
      )}

      {step === Step.DATE && (
        <StepFooter>
          <NightsRow />
          <FooterButton disabled={nights === null} onClick={goNext}>
            {!dates.startDate
              ? "가는 날을 골라 주세요"
              : nights === null
                ? "오는 날을 골라 주세요"
                : `${nightsLabel(nights)}로 정하기`}
          </FooterButton>
        </StepFooter>
      )}

      {step === Step.COMPANION && (
        <StepFooter>
          <FooterButton disabled={!companion} onClick={goNext}>
            {companion ? "다음" : "누구와 가는지 골라 주세요"}
          </FooterButton>
        </StepFooter>
      )}

      {(step === Step.TRIP_TYPE || step === Step.STYLE) && (
        <StepFooter>
          {step === Step.TRIP_TYPE && savedTemplates.length > 0 && (
            <FooterButton
              variant="plain"
              h="48px"
              mb={1}
              fontSize="15px"
              color="gray.800"
              onClick={() => setIsTemplateOpen(true)}
            >
              <ClipboardList size={18} />내 체크리스트로 시작
            </FooterButton>
          )}
          <FooterButton onClick={isLastStep ? handleCreate : goNext}>
            {isLastStep ? `준비물 ${itemCount}개 담기` : "다음"}
          </FooterButton>
        </StepFooter>
      )}

      <TemplateStartSheet
        isOpen={isTemplateOpen}
        onClose={() => setIsTemplateOpen(false)}
        templates={savedTemplates}
        onSelect={handleSelectTemplate}
      />
    </Flex>
  );
}
